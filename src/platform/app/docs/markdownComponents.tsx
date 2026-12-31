import { getSystems } from '#studio/systems';
const SYSTEM_SPECS = getSystems();
import { useContext, type ComponentProps } from 'react';
import { Link } from '@tanstack/react-router';
import type { MDXComponents } from 'mdx/types';
import { DocBase } from '@/platform/app/docs/DocBase';
import { markdownPath } from './referenceLinks';
import ArtifactEmbed from '@/platform/app/artifacts/ArtifactEmbed';
import { MermaidDiagram } from '@/platform/app/diagrams/MermaidDiagram';
import type { Manifest } from '@/platform/app/data/types';
import { useManifest } from '@/platform/app/data/useManifest';
import { sourceArtifactPath } from '@/platform/app/artifacts/artifactLinks';

const systemIdentities = Object.fromEntries(Object.entries(SYSTEM_SPECS).map(([key, spec]) => [key, spec.studioId!]));

// Styling for Markdown comes from Tailwind Typography's `studio-prose` classes (see Prose).
// This map covers only what CSS can't: app links navigate without a reload, and
// outside links open in a new tab. In a prototype document, a link like ./main or
// ../lofi/main.tsx is relative to the document, so it keeps working if the prototype's
// folder is renamed. (Moving the document or the file it points to still breaks it.)
function MarkdownLink({ href = '', ...props }: ComponentProps<'a'>) {
  const base = useContext(DocBase);
  const address = appAddress(href, base, useManifest());
  if (address)
    return (
      <Link
        to={address.pathname as never}
        search={Object.fromEntries(address.searchParams) as never}
        hash={address.hash.slice(1) || undefined}
        {...props}
      />
    );
  if (href.startsWith('#')) return <a href={href} {...props} />;
  return <a href={href} target='_blank' rel='noopener noreferrer' {...props} />;
}

/** The app page a document's link opens, or null when it leads elsewhere: outside the app, or within the document. */
export function appAddress(href: string, base: string | null, manifest: Manifest): URL | null {
  const rooted = href.startsWith('/') && !href.startsWith('//');
  if (!rooted && (base === null || /^[#?]|^[a-z][a-z0-9+.-]*:|^\/\//i.test(href))) return null;
  const url = new URL(href, rooted ? 'http://doc' : `http://doc${base}/`);
  url.pathname = sourceArtifactPath(manifest, url.pathname) ?? markdownPath(url.pathname, systemIdentities);
  return url;
}

export const markdownComponents: MDXComponents = {
  a: MarkdownLink,
  'mermaid-diagram': MermaidDiagram,
  'prototype-artifact': ArtifactEmbed,
};
