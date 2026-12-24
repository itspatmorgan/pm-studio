// The media gateway: the only way to add to the bucket or take from it. (The published site reads what it streams: site/worker.js.) A plain fetch handler, so it runs on Cloudflare Workers
// (with the bucket bound as MEDIA) and could run elsewhere with an S3 client in place of the binding. `pnpm media setup`
// deploys it with REPO and VISIBILITY from the module's config.json.
//
//   GET|HEAD /files/<sha256>   the file stored under that hash
//   PUT      /files/<sha256>   store a file; the bucket refuses bytes that don't match the hash
//   DELETE   /files/<sha256>   delete a stored file (cleanup and purge)
//   GET      /files?cursor=    what's stored, a page at a time: { files: [{ sha256, size, uploaded }], cursor }
//   GET      /access           what the caller may do: { read, write, remove }
//   GET|HEAD /cache/<name>     a cached picture, such as a captured cover (<key>-<theme>.webp)
//   PUT      /cache/<name>     keep one; its name is a fingerprint of what it was drawn from, not of its bytes
//   DELETE   /cache/<name>     delete one (cleanup)
//   GET      /cache?cursor=    what's cached, a page at a time: { files: [{ name, size, uploaded }], cursor }
//
// Files are kept for as long as something in the repository names them (cleanup.ts). Cached pictures are kept the
// same way, by key, and can always be drawn again: the studio draws a page live until it has one.
//
// Access follows the repository (REPO, such as owner/name), so nobody holds bucket keys:
// - A GitHub token (from gh, git's credential helper, or GITHUB_TOKEN) is asked of GitHub. Writing needs push access.
//   Reading needs read access on a private repository, and push access on a public one, where everyone can read.
// - A GitHub Actions OIDC token whose `repository` is REPO may read, so the studio's own CI can build with its media.
//   A fork's pull request gets no such token.
// With VISIBILITY "public", anyone may read; writing still needs push access.
// The studio's deploy workflow (DEPLOY_WORKFLOW) running from its default branch may also keep cached pictures (not
// files), so the pictures it takes of what was missing reach everyone, as a contributor's do.
// Deleting and listing are for keeping the bucket clean (`pnpm media prune` and `purge`), so they're narrower: an Admin
// of the repository, or the studio's cleanup workflow (CLEANUP_WORKFLOW) running from its default branch (BRANCH).

const HASH = /^\/files\/([0-9a-f]{64})$/;
const ACCESS_TTL = 300; // seconds an answer from GitHub is reused
const OIDC_ISSUER = 'https://token.actions.githubusercontent.com';
const CLEANUP_WORKFLOW = '.github/workflows/media-cleanup.yml';
const DEPLOY_WORKFLOW = '.github/workflows/deploy.yml';
const PREFIX = 'sha256/';
const CACHE = 'cache/';
// A cached picture's name: a 64-character key, a variant, and an image type.
const CACHED = /^\/cache\/([0-9a-f]{64}-[a-z0-9]+\.(?:webp|png|jpg))$/;
const CACHE_LIMIT = 4 * 1024 * 1024;
const TYPES = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const caller = await access(request, env, url.origin);

    if (url.pathname === '/access' && request.method === 'GET') return Response.json(caller);

    if (url.pathname === '/files' && request.method === 'GET') {
      if (!caller.remove) return denied(caller);
      const page = await env.MEDIA.list({ prefix: PREFIX, cursor: url.searchParams.get('cursor') || undefined, limit: 1000 });
      return Response.json({
        files: page.objects.map(o => ({ sha256: o.key.slice(PREFIX.length), size: o.size, uploaded: new Date(o.uploaded).toISOString() })),
        cursor: page.truncated ? page.cursor : null,
      });
    }

    if (url.pathname === '/cache' && request.method === 'GET') {
      if (!caller.remove) return denied(caller);
      const page = await env.MEDIA.list({ prefix: CACHE, cursor: url.searchParams.get('cursor') || undefined, limit: 1000 });
      return Response.json({
        files: page.objects.map(o => ({ name: o.key.slice(CACHE.length), size: o.size, uploaded: new Date(o.uploaded).toISOString() })),
        cursor: page.truncated ? page.cursor : null,
      });
    }

    const cached = url.pathname.match(CACHED);
    if (cached) return cache(request, env, caller, cached[1]);

    const match = url.pathname.match(HASH);
    if (!match) return text(404, 'Not found.');
    const key = `${PREFIX}${match[1]}`;

    if (request.method === 'GET' || request.method === 'HEAD') {
      if (!caller.read) return denied(caller);
      const object = request.method === 'HEAD' ? await env.MEDIA.head(key) : await env.MEDIA.get(key);
      if (!object) return text(404, 'Not in the bucket.');
      const headers = new Headers({ 'content-type': 'application/octet-stream' });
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
        await env.MEDIA.put(key, request.body, { sha256: match[1] });
      } catch (e) {
        return text(400, `The bucket refused the file: ${e.message}`);
      }
      return text(201, 'Stored.');
    }

    if (request.method === 'DELETE') {
      if (!caller.remove) return denied(caller);
      await env.MEDIA.delete(key);
      return new Response(null, { status: 204 });
    }

    return text(405, 'Use GET, HEAD, PUT or DELETE.');
  },
};

// A cached picture. Its name says what it was drawn from, not what its bytes are, so a writer may replace one (a picture
// taken again of the same drawing); everyone with access reads the same one.
async function cache(request, env, caller, name) {
  const key = `${CACHE}${name}`;
  if (request.method === 'GET' || request.method === 'HEAD') {
    if (!caller.read) return denied(caller);
    const object = request.method === 'HEAD' ? await env.MEDIA.head(key) : await env.MEDIA.get(key);
    if (!object) return text(404, 'Not cached.');
    const headers = new Headers({ 'content-type': TYPES[name.split('.').pop()] });
    headers.set('etag', object.httpEtag);
    headers.set('content-length', String(object.size));
    headers.set('cache-control', caller.public ? 'public, max-age=86400' : 'private, max-age=86400');
    return new Response(request.method === 'HEAD' ? null : object.body, { headers });
  }
  if (request.method === 'PUT') {
    if (!caller.cache) return denied(caller);
    const size = Number(request.headers.get('content-length'));
    if (!size) return text(411, 'Send a Content-Length.');
    if (size > CACHE_LIMIT) return text(413, 'A cached picture is at most 4 MB.');
    await env.MEDIA.put(key, request.body, { httpMetadata: { contentType: TYPES[name.split('.').pop()] } });
    return text(201, 'Cached.');
  }
  if (request.method === 'DELETE') {
    if (!caller.remove) return denied(caller);
    await env.MEDIA.delete(key);
    return new Response(null, { status: 204 });
  }
  return text(405, 'Use GET, HEAD, PUT or DELETE.');
}

async function access(request, env, audience) {
  const isPublic = env.VISIBILITY === 'public';
  const none = { read: isPublic, write: false, cache: false, remove: false, public: isPublic };
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return none;
  try {
    if (token.split('.').length === 3) {
      const claims = await actionsToken(token, env.REPO, audience);
      if (!claims) return none;
      const branch = env.BRANCH || 'main';
      return {
        ...none,
        read: true,
        cache: defaultBranchRun(claims, env.REPO, branch, DEPLOY_WORKFLOW),
        remove: defaultBranchRun(claims, env.REPO, branch, CLEANUP_WORKFLOW),
      };
    }
    const repo = await githubRepo(token, env.REPO);
    if (!repo) return none;
    const { pull, push, admin } = repo.permissions || {};
    return { read: isPublic || (repo.private ? !!pull : !!push), write: !!push, cache: !!push, remove: !!admin, public: isPublic };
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

// The claims of a GitHub Actions OIDC token signed by GitHub, for this gateway, from a workflow in this repository, or
// null.
async function actionsToken(token, repo, audience) {
  const [head, body, signature] = token.split('.');
  const header = JSON.parse(decode(head));
  const claims = JSON.parse(decode(body));
  if (header.alg !== 'RS256' || claims.iss !== OIDC_ISSUER) return null;
  if (claims.repository !== repo || claims.exp * 1000 < Date.now()) return null;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(audience)) return null;
  const jwks = await (await fetch(`${OIDC_ISSUER}/.well-known/jwks`, { cf: { cacheTtl: 3600 } })).json();
  const jwk = jwks.keys.find(k => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    bytes(decode(signature, true)),
    new TextEncoder().encode(`${head}.${body}`),
  );
  return valid ? claims : null;
}

// Whether a token is a given workflow's, run from the default branch (BRANCH, `main` unless set): a branch can't rewrite
// the workflow to do what it likes, since only what's merged runs as the default branch's.
function defaultBranchRun(claims, repo, branch, workflow) {
  const ref = `refs/heads/${branch}`;
  return claims.ref === ref && claims.workflow_ref === `${repo}/${workflow}@${ref}`;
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
