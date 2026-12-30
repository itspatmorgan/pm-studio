// A document's page: written on in place by someone who can change it, and read by everyone else.
import type { ComponentProps } from 'react';
import type { ArtifactContext } from '../data/fileTypeModule';
import { useArtifactSource } from '../source/access';
import { DocumentEditor } from './documentEditor';
import MarkdownPage from './MarkdownPage';

type DocumentPageProps = ComponentProps<typeof MarkdownPage> & {
  artifact: ArtifactContext;
  source?: { content: string; version: string };
};

export default function DocumentPage({ source, ...page }: DocumentPageProps) {
  const access = useArtifactSource(page.artifact.proto, page.artifact.item);
  if (!DocumentEditor || !source || !access.editable) return <MarkdownPage {...page} />;
  return (
    <DocumentEditor
      key={page.docKey}
      access={access}
      initial={source}
      artifact={page.artifact}
      base={page.base}
      docKey={page.docKey}
    />
  );
}
