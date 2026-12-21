import { useEffect, useState } from 'react';
import { REPOSITORY } from '../_data/site';

/** The repository's stars, as GitHub writes them, or nothing if it doesn't answer. */
export function useStars() {
  const [stars, setStars] = useState<string>();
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
