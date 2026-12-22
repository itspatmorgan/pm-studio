import { useState } from 'react';
import { body, listed, name, nameLink, Out, serif } from '../type';

// Something of his that's published elsewhere: its cover, its name and where it was. It opens beside the site.

export type Media = { title: string; sub: string; href: string; image: string; alt: string };

/** A cover, or its name if the picture can't be had. */
function Cover({ image, alt, title, small }: { image: string; alt: string; title: string; small?: boolean }) {
  const [gone, setGone] = useState(false);
  return (
    <span className="relative grid aspect-video place-items-center overflow-hidden border border-(--line)">
      {gone ? <span className={`${serif} px-2 text-center text-muted-foreground ${small ? 'text-[13px]' : 'text-[1.25rem]'}`}>{title}</span> : <img src={image} alt={alt} loading="lazy" onError={() => setGone(true)} className="absolute inset-0 size-full object-cover" />}
    </span>
  );
}

export function MediaCard({ title, sub, href, image, alt }: Media) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group block">
      <Cover image={image} alt={alt} title={title} />
      <span className={`${name} mt-5 block`}><span className={nameLink}>{title}</span> <Out size={18} className="align-baseline text-muted-foreground" /></span>
      <span className={`${body} mt-2 block`}>{sub}</span>
    </a>
  );
}

/** The same, as a row in a list of them. */
export function MediaRow({ title, sub, href, image, alt }: Media) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-4 sm:gap-7 sm:py-5">
      <span className="block w-24 shrink-0 sm:w-44"><Cover image={image} alt={alt} title={title} small /></span>
      <span className="min-w-0">
        <span className={`${listed} block`}><span className={nameLink}>{title}</span></span>
        <span className={`${body} mt-1 block`}>{sub}</span>
      </span>
      <Out size={18} className="ml-auto text-muted-foreground transition-colors group-hover:text-foreground" />
    </a>
  );
}
