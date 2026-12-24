// Prototype navigation: everything about the prototype at the top (PrototypeHeader.tsx, or the
// Context / Skills tabs for a system content section), then its files (FileTree.tsx). It is a
// SectionNav (shell/nav/), so it resizes like every section's navigation.
import type { Artifact, Prototype } from '@/platform/app/data/types';
import { SectionNav } from '@/platform/app/shell/nav';
import PrototypeHeader from '@/platform/modules/prototypes/viewer/PrototypeHeader';
import { FileTree } from '#studio/ui';
import type { FileTreePolicy } from '#studio/ui';
import { contributedArtifactActions, itemTypeExtension } from '@/platform/app/extensions';
import { itemTypeOf } from '#studio/data';
import type { ItemType } from '#studio/module';
import { isModuleSection } from '@/platform/core/roots';
import { prototypeFileTreePolicy } from './fileTreePolicy';
import { PrototypePages } from './PrototypePages';

// Its files' menus also carry what other modules add to them (ModuleApp.artifactActions).
const base = { ...prototypeFileTreePolicy, artifactActions: contributedArtifactActions };
// What an item's type declares about its files (ItemType.files): what its "+" offers, the folders kept last, and the
// heading over its files.
const declared = (policy: FileTreePolicy, { files }: ItemType): FileTreePolicy => ({
  ...policy,
  heading: files.heading,
  last: files.last,
  newOptions: (folder, context) =>
    policy.newOptions(folder, context).filter(option => files.offer === 'all' || files.offer.includes(option.target)),
});
// An item's navigation: its type's declaration, then what its module adds (ModuleApp.itemType), made once per key.
const policies = new Map<string, FileTreePolicy>();
const policyFor = (key: string) => {
  if (!policies.has(key)) {
    const type = itemTypeOf(key);
    const shared = isModuleSection(key) ? base : { ...base, Above: PrototypePages };
    const policy = type ? declared(shared, type) : shared;
    policies.set(key, itemTypeExtension(key)?.tree?.(policy) ?? policy);
  }
  return policies.get(key)!;
};

export default function PrototypeNav({ proto, current }: { proto: Prototype; current: Artifact | undefined }) {
  return (
    <SectionNav label='Prototype navigation'>
      <PrototypeHeader proto={proto} />
      <FileTree policy={policyFor(proto.contributorKey)} proto={proto} current={current} />
    </SectionNav>
  );
}
