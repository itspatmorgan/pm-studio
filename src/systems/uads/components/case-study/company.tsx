/** `mark` is how much larger its logo is set than a square one, for a logo much wider than it is tall, so they all look one size. */
export type Company = { name: string; logo: string; mark?: number };

/** A company's logo and name as one line of type, at the size of whatever holds it: a page's title block, or the bar over its slides. The
 *  logo sits centred in its square with room around it, so the square is a little taller than the capitals and centred on them. */
export function CompanyName({ company }: { company: Company }) {
  return (
    <>
      <img src={company.logo} width={64} height={64} alt="" style={{ scale: company.mark }} className="mr-[0.4em] inline-block size-[0.9em] align-[-0.1em] invert dark:invert-0" />
      {company.name}
    </>
  );
}
