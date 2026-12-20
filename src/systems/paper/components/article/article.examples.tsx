import { PatternArt } from '../pattern-engine';
import { inks } from '../ink';
import { Prose } from './article';

/** Every tag Markdown makes. */
export const Everything = () => (
  <div className="w-full max-w-[45rem] px-6">
    <Prose>
      <p>A paragraph, with <a href="https://www.unknownarts.co">a link</a>, <strong>something strong</strong>, <em>something in italic</em> and <code>a little code</code> in it.</p>
      <h2>A part of the essay</h2>
      <p>A part opens with its heading, and what’s under it stays close.</p>
      <h3>A part of a part</h3>
      <ul>
        <li>A thing in a list</li>
        <li>Another, long enough that it goes on to a second line and shows that the words keep to their own edge rather than the mark’s</li>
      </ul>
      <h4>Smaller still</h4>
      <ol>
        <li>First one thing</li>
        <li>Then the next</li>
      </ol>
      <blockquote><p>We shape our tools, and thereafter our tools shape us.</p></blockquote>
      <figure>
        <div className="relative aspect-video border border-foreground/20"><PatternArt visual={{ pattern: 'subdivision', seed: 481 }} colors={inks} /></div>
      </figure>
      <pre><code>{'pnpm install\npnpm studio dev'}</code></pre>
      <table>
        <thead><tr><th>Column</th><th>Another</th></tr></thead>
        <tbody><tr><td>One</td><td>Two</td></tr></tbody>
      </table>
      <hr />
      <p>And after a rule.</p>
    </Prose>
  </div>
);
