// What a module's section says about one of its items' files, for the places that show it elsewhere: its name in an
// embed's title bar or on a canvas, and, for a file drawn at a fixed size (a visual at its format), that size, so an
// embed lays it out at that width and shows all of its height. A section module declares it with
// ModuleApp.sectionItem.describe; the module registry (modules.ts) hands the answers over here as it starts, so artifact
// resolution, which the public data API exports, never imports the registry.
import type { Artifact, Manifest, Prototype } from '@/platform/app/data/types';

export type ArtifactDescription = {
  /** The file's name where it's shown on its own, such as "Bot Signals · v01" for a visual's version. */
  label?: string;
  /** The fixed canvas it's drawn on, in CSS pixels, for a file that is drawn at one size. */
  size?: { name: string; width: number; height: number };
};
export type DescribeArtifact = (proto: Prototype, item: Artifact, manifest: Manifest) => ArtifactDescription | undefined;

let describers: Readonly<Record<string, DescribeArtifact>> = {};

export const setContributedDescriptions = (next: Readonly<Record<string, DescribeArtifact>>) => {
  describers = next;
};

// What the item's section says about the file, or nothing for a prototype or a section that says nothing.
export const describeArtifact = (proto: Prototype, item: Artifact, manifest: Manifest) =>
  describers[proto.contributorKey]?.(proto, item, manifest);
