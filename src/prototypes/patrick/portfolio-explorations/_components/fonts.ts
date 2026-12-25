// Display faces under trial for the site (OFL, from Fontsource). Registered from code rather than
// CSS url() so the preview records them as inputs. Family names are prefixed so they can't collide
// with a system's.
import bricolage from '../assets/fonts/bricolage-grotesque-latin-standard-normal.woff2';
import instrumentItalic from '../assets/fonts/instrument-serif-latin-400-italic.woff2';
import instrumentRegular from '../assets/fonts/instrument-serif-latin-400-normal.woff2';
import newsreaderItalic from '../assets/fonts/newsreader-latin-standard-italic.woff2';
import newsreaderRegular from '../assets/fonts/newsreader-latin-standard-normal.woff2';

const faces: [string, string, FontFaceDescriptors][] = [
  ['Wow Instrument Serif', instrumentRegular, { weight: '400', style: 'normal' }],
  ['Wow Instrument Serif', instrumentItalic, { weight: '400', style: 'italic' }],
  ['Wow Newsreader', newsreaderRegular, { weight: '200 800', style: 'normal' }],
  ['Wow Newsreader', newsreaderItalic, { weight: '200 800', style: 'italic' }],
  ['Wow Bricolage', bricolage, { weight: '200 800', stretch: '75% 100%', style: 'normal' }],
];

const registered = Symbol.for('portfolio-wow-factor.fonts');
const scope = globalThis as unknown as Record<symbol, boolean>;
if (typeof document !== 'undefined' && !scope[registered]) {
  scope[registered] = true;
  for (const [family, url, descriptors] of faces) {
    const face = new FontFace(family, `url("${url}") format("woff2")`, { display: 'swap', ...descriptors });
    document.fonts.add(face);
    void face.load().catch(() => undefined);
  }
}
