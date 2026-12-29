// A new light or weather comes in as one picture: the browser keeps the street as it was, the page is drawn once in the
// new light behind it, and one fades into the other. The sky, the sign, the houses, the lamps and the controls each fading
// for themselves drifted apart, and it was more than Safari could draw in time. Where a browser can't, it changes at once.
import { flushSync } from 'react-dom';

/** How long to hold the last frame for the new light's pictures to arrive. */
const HERE_WITHIN = 400;
const FADE: OptionalEffectTiming = { duration: 700, easing: 'ease-in-out' };

/** How much faster a fade ends once something's pressed under it. */
const HURRIES = 4;

let current: ViewTransition | null = null;

const isInView = (img: HTMLImageElement) => {
  const { left, right } = img.getBoundingClientRect();
  return right > 0 && left < window.innerWidth;
};

/** The browser gives a press during a fade to the page as a whole, so it's passed on to the button it was meant for. */
const pressAt = ({ clientX, clientY }: MouseEvent) => document.elementFromPoint(clientX, clientY)?.closest('button')?.click();

/** Fades the page to what `change` makes of it, once any fade before it has finished. */
export async function fadeLight(root: HTMLElement, isWanted: () => boolean, change: () => void) {
  await current?.finished;
  if (!isWanted()) return;
  if (!document.startViewTransition) {
    flushSync(change);
    return;
  }
  root.dataset.changing = '';
  const fade = document.startViewTransition(async () => {
    flushSync(change);
    // Not decode(): asked that of a picture on screen, Safari's engine can leave it out until it's done.
    const coming = [...document.images].filter(img => !img.complete && isInView(img)).map(img => new Promise(done => img.addEventListener('load', done)));
    if (coming.length) await Promise.race([Promise.all(coming), new Promise(done => setTimeout(done, HERE_WITHIN))]);
  });
  current = fade;
  const settled = () => {
    delete root.dataset.changing;
  };
  fade.ready.then(() => {
    settled();
    const page = document.documentElement;
    // The new picture comes in over the last one, which stays whole behind it. The browser's own way fades both and adds
    // them up, which Safari's engine doesn't always do, and the white page showed through.
    for (const animation of page.getAnimations({ subtree: true })) {
      if (animation.effect instanceof KeyframeEffect && animation.effect.pseudoElement?.startsWith('::view-transition')) animation.cancel();
    }
    const comingIn = page.animate({ opacity: [0, 1] }, { ...FADE, pseudoElement: '::view-transition-new(root)' });
    const onPress = (press: PointerEvent) => {
      if (press.target !== page) return;
      comingIn.updatePlaybackRate(HURRIES);
      window.addEventListener('click', click => click.target === page && void fade.finished.then(() => pressAt(click)), { once: true });
    };
    window.addEventListener('pointerdown', onPress);
    void fade.finished.then(() => window.removeEventListener('pointerdown', onPress));
  }, settled);
}

/** The street is moving, and the last light's picture of it can't follow. */
export const endLightFade = () => current?.skipTransition();
