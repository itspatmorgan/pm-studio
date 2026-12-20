/** @studio-id tc3b4fm8y98jv6nx */
import { useSearchParams } from '@module/prototypes';
import { Bench } from './_components/bench';
import { fromSearch } from './_components/drawing';

// Pattern Engine: the workbench for the WebGL pattern engine in @itspatmorgan/kit, which draws every essay's art on itspatmorgan.com.
// Each essay's art links here with its pattern, seed and settings in the address, so it opens on that piece. The new site's home page
// opens it over itself. A new link starts it over.
export default function PatternEngine() {
  const search = useSearchParams();
  return <Bench key={search.toString()} initial={fromSearch(search)} />;
}
