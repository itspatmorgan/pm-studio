// Google's own typeface, open source since 2025 (assets/fonts/OFL.txt), in Latin only. It's loaded here rather than with
// @font-face because the studio's preview can't verify a file that only a stylesheet mentions.
import medium from '../assets/fonts/google-sans-500.woff2';
import regular from '../assets/fonts/google-sans-400.woff2';

export function loadGoogleSans() {
  for (const [url, weight] of [
    [regular, '400'],
    [medium, '500 700'],
  ]) {
    const face = new FontFace('Google Sans', `url(${url})`, { weight, display: 'swap' });
    document.fonts.add(face);
    // Without it the text stays in the next font of the stack.
    face.load().catch(() => {});
  }
}
