import { useMemo } from 'react';
import type { SourceAccess } from '@/platform/core/source/access';
import { canChangePrototype, readSource, repoPath, useMe, writeSource } from '@/platform/app/data/files';
import { artifactAvailability } from '@/platform/core/fileTypes';
import { SYSTEM_CONTENT_KEY } from '@/platform/core/roots';
import { FILE_TYPES } from '@/platform/app/data/fileTypes';
import type { Artifact, Prototype } from '@/platform/app/data/types';

/** A file's words, and whether they can be changed here. */
export function useArtifactSource(proto: Prototype, item: Artifact): SourceAccess {
  const me = useMe();
  const editable = artifactAvailability(FILE_TYPES[item.fileType], {
    local: import.meta.env.DEV,
    editable: canChangePrototype(proto, me),
    present: true,
    renderer: true,
    scope: proto.contributorKey === SYSTEM_CONTENT_KEY ? 'systemContent' : 'prototype',
  }).editSource.available;
  return useMemo(
    () => ({
      path: repoPath(proto, item.path),
      editable,
      read: () => readSource(proto, item.path),
      write: (content: string, base: string) => writeSource(proto, item.path, content, base),
    }),
    [proto.contributorKey, proto.id, item.path, editable],
  );
}
