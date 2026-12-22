import { body, caption, heading, intro, lead, link, listed, name, nameLink, Out, rowLink, small } from './type';

export const Sizes = () => (
  <div className="space-y-6">
    <p className={heading}>He sets his mind to unknown arts</p>
    <p className={lead}>Sublime Security</p>
    <p className={name}>Rua dos Azulejos</p>
    <p className={listed}>Design Studio is yours to try</p>
    <p className={caption}>18:23, the light turns gold</p>
    <p className={`${intro} max-w-[52ch]`}>Sublime makes agentic email security. I joined as its first individual contributor product designer.</p>
    <p className={`${body} max-w-[34ch]`}>An interactive street in Lisbon that I designed and built. It keeps the real city’s hours.</p>
    <p className={small}>October 21, 2026</p>
  </div>
);

export const Links = () => (
  <div className="flex flex-wrap items-baseline gap-8 text-[15px]">
    <a href="#name" className={`${name} ${nameLink}`}>Pattern Engine</a>
    <a href="#all" className={link}>All 193 essays →</a>
    <a href="https://github.com/itspatmorgan" target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>GitHub <Out /></a>
  </div>
);

export const Row = () => (
  <a href="#essay" className="group flex items-baseline justify-between gap-8 border-y border-(--line) py-4">
    <span className={`${listed} ${rowLink}`}>Build a Design OS</span>
    <span className={small}>August 30, 2026</span>
  </a>
);
