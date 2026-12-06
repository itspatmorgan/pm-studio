// The media gateway: the only thing that holds the bucket. A plain fetch handler, so it runs on Cloudflare Workers
// (with the bucket bound as MEDIA) and could run elsewhere with an S3 client in place of the binding.
//
//   GET|HEAD /files/<sha256>   the file stored under that hash
//   PUT      /files/<sha256>   store a file; the bucket refuses bytes that don't match the hash
//   GET      /access           what the caller may do: { read, write }
//
// Access follows the repository (REPO, such as owner/name), so nobody holds bucket keys:
// - A GitHub token (from gh, git's credential helper, or GITHUB_TOKEN) is asked of GitHub. Writing needs push access.
//   Reading needs read access on a private repository, and push access on a public one, where everyone can read.
// - A GitHub Actions OIDC token whose `repository` is REPO may read, so the studio's own CI can build with its media.
//   A fork's pull request gets no such token.
// With VISIBILITY "public", anyone may read; writing still needs push access.

const HASH = /^\/files\/([0-9a-f]{64})$/;
const ACCESS_TTL = 300; // seconds an answer from GitHub is reused
const OIDC_ISSUER = 'https://token.actions.githubusercontent.com';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const caller = await access(request, env, url.origin);

    if (url.pathname === '/access' && request.method === 'GET') return Response.json(caller);

    const match = url.pathname.match(HASH);
    if (!match) return text(404, 'Not found.');
    const key = `sha256/${match[1]}`;

    if (request.method === 'GET' || request.method === 'HEAD') {
      if (!caller.read) return denied(caller);
      const object = request.method === 'HEAD' ? await env.MEDIA.head(key) : await env.MEDIA.get(key);
      if (!object) return text(404, 'Not in the bucket.');
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set('etag', object.httpEtag);
      headers.set('content-length', String(object.size));
      // A hash names one exact file forever.
      headers.set('cache-control', caller.public ? 'public, max-age=31536000, immutable' : 'private, max-age=31536000, immutable');
      return new Response(request.method === 'HEAD' ? null : object.body, { headers });
    }

    if (request.method === 'PUT') {
      if (!caller.write) return denied(caller);
      if (await env.MEDIA.head(key)) return text(200, 'Already stored.');
      if (!request.headers.get('content-length')) return text(411, 'Send a Content-Length.');
      try {
        await env.MEDIA.put(key, request.body, {
          sha256: match[1],
          httpMetadata: { contentType: request.headers.get('content-type') || 'application/octet-stream' },
        });
      } catch (e) {
        return text(400, `The bucket refused the file: ${e.message}`);
      }
      return text(201, 'Stored.');
    }

    return text(405, 'Use GET, HEAD or PUT.');
  },
};

async function access(request, env, audience) {
  const isPublic = env.VISIBILITY === 'public';
  const none = { read: isPublic, write: false, public: isPublic };
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return none;
  try {
    if (token.split('.').length === 3) return { ...none, read: await actionsToken(token, env.REPO, audience) };
    const repo = await githubRepo(token, env.REPO);
    if (!repo) return none;
    const { pull, push } = repo.permissions || {};
    return { read: isPublic || (repo.private ? !!pull : !!push), write: !!push, public: isPublic };
  } catch {
    return none;
  }
}

// GitHub's view of the repository for this token, reused briefly by the token's hash (never the token itself).
async function githubRepo(token, repo) {
  const digest = await sha256(token);
  const cacheKey = new Request(`https://media-gateway.internal/repo/${digest}`);
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached.json();
  const res = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'studio-media-gateway' },
  });
  const body = res.ok ? await res.json() : null;
  const answer = body && { private: body.private, permissions: body.permissions };
  // Keep only GitHub's settled answers; a rate limit or an outage is asked again next time.
  if (!res.ok && res.status !== 401 && res.status !== 404) return answer;
  await caches.default.put(
    cacheKey,
    Response.json(answer, { headers: { 'cache-control': `max-age=${ACCESS_TTL}` } }),
  );
  return answer;
}

// A GitHub Actions OIDC token: signed by GitHub, for this gateway, from a workflow in this repository.
async function actionsToken(token, repo, audience) {
  const [head, body, signature] = token.split('.');
  const header = JSON.parse(decode(head));
  const claims = JSON.parse(decode(body));
  if (header.alg !== 'RS256' || claims.iss !== OIDC_ISSUER) return false;
  if (claims.repository !== repo || claims.exp * 1000 < Date.now()) return false;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(audience)) return false;
  const jwks = await (await fetch(`${OIDC_ISSUER}/.well-known/jwks`, { cf: { cacheTtl: 3600 } })).json();
  const jwk = jwks.keys.find(k => k.kid === header.kid);
  if (!jwk) return false;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    bytes(decode(signature, true)),
    new TextEncoder().encode(`${head}.${body}`),
  );
}

function decode(part, raw = false) {
  const binary = atob(part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '='));
  return raw ? binary : new TextDecoder().decode(bytes(binary));
}

function bytes(binary) {
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function denied(caller) {
  return text(caller.read || caller.write ? 403 : 401, 'No access: this media follows access to the repository.');
}

function text(status, message) {
  return new Response(`${message}\n`, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
