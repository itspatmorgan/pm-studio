import { everyEssay } from '../essay-timeline';
import { Article } from './article';

/** An essay’s title, art and words, in one column. */
export const Essay = () => (
  <Article essay={everyEssay[0]} source="First published in Unknown Arts">
    <p>The essay starts here, as wide as everything above it.</p>
  </Article>
);
