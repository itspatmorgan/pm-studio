// Whether a drawing is shown where nobody can use it: a thumbnail, a board, a canvas, an export. There it holds one finished moment.
// An embed whose host gives it the pointer (the Visuals stage) plays, as the page does.
export const held = () => {
  if (typeof document === 'undefined') return false; // on a server: a site rendering its pages ahead
  const { previewSurface, previewInert } = document.documentElement.dataset;
  return previewSurface === 'embed' && previewInert !== 'false';
};
