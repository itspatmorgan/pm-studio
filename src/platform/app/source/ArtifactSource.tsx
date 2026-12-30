import type { ReactNode } from 'react';
import SourceEditor from '@/platform/core/source/SourceEditor';
import { FILE_TYPES } from '@/platform/app/data/fileTypes';
import type { Artifact, Prototype } from '@/platform/app/data/types';
import { useArtifactSource } from './access';

// Adapt prototype and system content file access to the shared platform editor.
export default function ArtifactSource({
  proto,
  item,
  label,
  actions,
  onDirty,
}: {
  proto: Prototype;
  item: Artifact;
  label?: ReactNode;
  actions?: ReactNode;
  onDirty?: (dirty: boolean) => void;
}) {
  const source = useArtifactSource(proto, item);
  return (
    <SourceEditor
      source={source}
      language={FILE_TYPES[item.fileType].language ?? 'text'}
      label={label}
      actions={actions}
      onDirty={onDirty}
    />
  );
}
