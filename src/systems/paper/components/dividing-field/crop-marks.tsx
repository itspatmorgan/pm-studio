/** A printer's corner marks, for a drawing that's a composition of its own. One to a page. */
export function CropMarks() {
  const line = 'bg-foreground/35';
  const corner = (pos: string, h: string, v: string) => (
    <span key={pos} className={`pointer-events-none absolute ${pos}`} aria-hidden="true">
      <span className={`absolute h-px w-4 ${line} ${h}`} />
      <span className={`absolute h-4 w-px ${line} ${v}`} />
    </span>
  );
  return (
    <>
      {corner('-top-3 -left-3', 'top-3 -left-2', '-top-2 left-3')}
      {corner('-top-3 -right-3', 'top-3 -right-2', '-top-2 right-3')}
      {corner('-bottom-3 -left-3', 'bottom-3 -left-2', '-bottom-2 left-3')}
      {corner('-bottom-3 -right-3', 'bottom-3 -right-2', '-bottom-2 right-3')}
    </>
  );
}
