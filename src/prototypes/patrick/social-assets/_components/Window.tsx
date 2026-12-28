// The real thing in a window, as the site draws one: square, in hairlines, with nothing of a browser but its three boxes.
export function Window({ image, className = '' }: { image: string; className?: string }) {
  return (
    <div className={`absolute border border-[#4a3726]/45 bg-[#faf8f4] ${className}`}>
      <div className="flex h-9 items-center gap-2 border-b border-[#4a3726]/30 px-4">{[0, 1, 2].map(i => <i key={i} className="size-2.5 border border-[#4a3726]/50" />)}</div>
      <img src={image} alt="" className="block w-full" />
    </div>
  );
}
