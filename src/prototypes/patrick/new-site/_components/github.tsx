import { outlined } from '@/systems/uads/components/button';
import { GithubIcon, HugeiconsIcon, StarIcon } from '@/systems/uads/libraries/icons';
import { REPOSITORY } from '../_data/site';
import { useStars } from './stars';

/** The repository, and how many have starred it. */
export function GitHub() {
  const stars = useStars();
  return (
    <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" aria-label={`View Design Studio on GitHub${stars ? `, ${stars} stars` : ''}`} className={`${outlined} h-11! text-[15px]!`}>
      <HugeiconsIcon icon={GithubIcon} size={18} aria-hidden="true" />
      <span className="max-sm:hidden">GitHub</span>
      {stars && <span className="inline-flex items-center gap-1.5 tabular-nums sm:border-l sm:border-(--line) sm:pl-2.5"><HugeiconsIcon icon={StarIcon} size={15} aria-hidden="true" />{stars}</span>}
    </a>
  );
}
