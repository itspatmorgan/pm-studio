import picture from '../../assets/images/site/studio-case/launch-post.jpg';
import { LinkCard, LinkList } from './link-card';
export const CardAndList = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <LinkCard label="Design Studio" detail="An open-source prototyping environment" href="/design-studio" image={picture} featured />
    <LinkList
      rows={[
        { label: 'Source on GitHub', detail: 'itspatmorgan/design-studio', href: 'https://github.com/itspatmorgan/design-studio', image: 'github' },
        { label: 'Design Studio case study', detail: 'How I designed and built it', href: '/work/design-studio', image: picture },
      ]}
    />
  </div>
);
