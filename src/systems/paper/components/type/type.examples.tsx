import { caption, link, nameLink, Out, serif, statement } from './type';

export const Voices = () => (
  <div className="space-y-5">
    <p className={`${statement} text-[3.25rem] leading-[1.05]`}>He sets his mind to unknown arts</p>
    <p className={`${serif} text-[1.625rem] leading-[1.15]`}>Rua dos Azulejos</p>
    <p className="max-w-[34ch] text-[15px] leading-relaxed text-muted-foreground">An interactive street in Lisbon that I designed and built. It keeps the real city’s hours.</p>
    <p className={caption}>18:23, the light turns gold</p>
  </div>
);

export const Links = () => (
  <div className="flex flex-wrap items-baseline gap-8 text-[15px]">
    <a href="#name" className={`${serif} ${nameLink} text-[1.625rem]`}>Pattern Engine</a>
    <a href="#all" className={link}>All work →</a>
    <a href="https://github.com/itspatmorgan" target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>GitHub <Out /></a>
  </div>
);
