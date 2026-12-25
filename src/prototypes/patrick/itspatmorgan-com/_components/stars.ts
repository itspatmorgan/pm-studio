import { useEffect, useState } from 'react';
import { REPOSITORY } from '../_data/site';

/** The count on December 23, 2026. It's what shows until GitHub answers, and when it won't: it takes only so many asks an hour from one
 * network. Raise it now and then. */
const KNOWN = '231';

/** The repository's stars, as GitHub writes them. */
export function useStars() {
  const [stars, setStars] = useState(KNOWN);
  useEffect(() => {
    const stop = new AbortController();
    fetch(REPOSITORY.replace('https://github.com/', 'https://api.github.com/repos/'), { signal: stop.signal })
      .then(r => (r.ok ? r.json() : null))
      .then((r: { stargazers_count?: number } | null) => r?.stargazers_count !== undefined && setStars(new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(r.stargazers_count).toLowerCase()))
      .catch(() => {});
    return () => stop.abort();
  }, []);
  return stars;
}
