// Links between items, the way a canvas stores them: the address of an item's page. A link
// resolves through the manifest to a prototype and an item, so it survives a change of host or
// base path, and one that points at nothing (the file was renamed or deleted) is reported as
// missing rather than breaking the page.
import { artifactSlug } from '@/platform/core/fileTypes';
import { artifactAddress, parsePrototypeAddress, prototypeAddress, resourceId } from '@/platform/core/resourceIdentity';
import { canonicalPath, parseAddress, isModuleSection, isSectionKey } from '@/platform/core/roots';
import type { Artifact, Manifest, Prototype } from '@/platform/app/data/types';
import { systemKeyFromIdentity } from '#studio/systems';

import { SYSTEM_CONTENT_KEY, contentParts, contentId } from '@/platform/core/roots';
import { contentAddress, allPrototypes } from '@/platform/app/data/manifest';
import { MODULES } from '@/platform/app/data/modules';
import { PROTOTYPES_KEY } from '@/platform/core/roots';

// The router's first path segments that are pages of a module (/systems/…, /documentation/…) and not items: the sections
// with no items of their own. The system content's and the module sections' addresses are item paths (/examples/<id>/<item>).
const APP_PAGES = new Set(MODULES.flatMap(m => (m.section && !m.section?.items ? [m.section.key] : [])));

// The app's address on this origin, without a trailing slash: "" at the root, "/repo" under a base path.
const base = () => import.meta.env.BASE_URL.replace(/\/$/, '');

// An item's path in the app, without the base: "/prototypes/samples/hello-world/lofi/main" (or "/systems/studio/context/principles").
export const artifactPath = (p: Prototype, item: Artifact) =>
  !isSectionKey(p.contributorKey)
    ? artifactAddress(resourceId(p.studioId), resourceId(item.studioId))
    : isModuleSection(p.contributorKey)
      ? // A module section's item by identities, as a prototype's: /visuals/<item>/artifacts/<artifact>.
        `/${p.contributorKey}/${resourceId(p.studioId)}/artifacts/${resourceId(item.studioId)}`
      : `${contentAddress(p.contributorKey, p.id)}/${artifactSlug(item.path).split('/').map(encodeURIComponent).join('/')}`;

// A prototype's or a module section item's own permanent address, which its artifacts' paths start with:
// "/prototypes/<id>", or "/visuals/<id>" for an item of a module's section.
export const itemAddress = (p: Pick<Prototype, 'contributorKey' | 'studioId'>) =>
  isModuleSection(p.contributorKey)
    ? `/${p.contributorKey}/${resourceId(p.studioId)}`
    : prototypeAddress(resourceId(p.studioId));

// An item's full URL on this origin.
export const artifactUrl = (p: Prototype, item: Artifact) =>
  `${window.location.origin}${base()}${artifactPath(p, item)}`;

// Relative Markdown references are resolved as source paths, then translated to
// public identity routes. Their authoring syntax continues to follow the file tree.
export function sourceArtifactPath(manifest: Manifest, path: string): string | null {
  const address = parseAddress(path);
  if (!address || isSectionKey(address.contributor)) return null;
  const proto = manifest.prototypes.find(
    proto => proto.contributorKey === address.contributor && proto.id === address.id,
  );
  const item = proto?.artifacts?.find(
    item => item.path === address.rest.join('/') || artifactSlug(item.path) === address.rest.join('/'),
  );
  return proto && item ? artifactPath(proto as Prototype, item) : null;
}

// Whether an app path ("/prototypes/samples/hello-world/lofi/main", or the older "/samples/hello-world/lofi/main")
// is in a prototype. A canvas shows only items from its own prototype, so prototypes stay self-contained.
export const isInPrototype = (path: string, p: { contributorKey: string; id: string; studioId?: string }) => {
  if (!isSectionKey(p.contributorKey)) {
    const address = parsePrototypeAddress(path);
    return Boolean(address?.artifactId && address.prototypeId === p.studioId);
  }
  const address = parseAddress(path);
  return Boolean(
    address &&
      address.rest.length &&
      address.contributor === p.contributorKey &&
      (isModuleSection(p.contributorKey)
        ? address.id === p.studioId && address.rest[0] === 'artifacts'
        : address.id === p.id),
  );
};

// The app path a link points at ("/prototypes/samples/hello-world/lofi/main"), or null if it isn't a link
// into this app: another origin, another site, or a page that isn't a prototype item. A link saved in the older
// form, "/samples/hello-world/lofi/main", comes back in today's.
export function appPathOf(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link, window.location.origin);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  const prefix = base();
  if (prefix && url.pathname !== prefix && !url.pathname.startsWith(`${prefix}/`)) return null;
  const path = url.pathname.slice(prefix.length);
  if (path.startsWith(`/${PROTOTYPES_KEY}/`))
    return parsePrototypeAddress(path)?.artifactId ? path.replace(/\/$/, '') : null;
  const address = parseAddress(path);
  return address &&
    isSectionKey(address.contributor) &&
    address.rest.length &&
    !APP_PAGES.has(path.split('/').filter(Boolean)[0])
    ? canonicalPath(path.replace(/\/$/, ''))
    : null;
}

// The prototype and item an app path opens, or null.
export function resolveArtifactPath(manifest: Manifest, path: string): { proto: Prototype; item: Artifact } | null {
  if (path.startsWith(`/${PROTOTYPES_KEY}/`)) {
    const address = parsePrototypeAddress(path);
    const proto = address && manifest.prototypes.find(proto => proto.studioId === address.prototypeId);
    const item = address?.artifactId && proto?.artifacts?.find(item => item.studioId === address.artifactId);
    return proto && item ? { proto: proto as Prototype, item } : null;
  }
  let address: ReturnType<typeof parseAddress>;
  try {
    address = parseAddress(path.split('/').map(decodeURIComponent).join('/'));
  } catch {
    return null;
  }
  if (!address || !isSectionKey(address.contributor)) return null;
  if (address.contributor === SYSTEM_CONTENT_KEY && path.startsWith('/systems/')) {
    const parts = contentParts(address.id);
    const key = systemKeyFromIdentity(parts.system);
    if (!key) return null;
    address = { ...address, id: contentId(key, parts.section) };
  }
  // A module section's item and its files are named by their identities (/visuals/<item>/artifacts/<artifact>); the
  // system content's by path. A prototype whose items aren't loaded yet (manifest.ts) has no items to find.
  const byIdentity = isModuleSection(address.contributor);
  const proto = allPrototypes(manifest).find(
    p => p.contributorKey === address.contributor && (byIdentity ? p.studioId === address.id : p.id === address.id),
  );
  const item = byIdentity
    ? address.rest[0] === 'artifacts'
      ? proto?.artifacts?.find(i => i.studioId === address.rest[1])
      : undefined
    : proto?.artifacts?.find(i => artifactSlug(i.path) === address.rest.join('/'));
  return proto && item ? { proto: proto as Prototype, item } : null;
}
