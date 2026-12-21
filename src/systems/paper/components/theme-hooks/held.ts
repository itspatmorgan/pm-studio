// Whether a drawing is shown where nobody can use it: a thumbnail, a board, a canvas, an export. There it holds one finished moment.
// An embed whose host gives it the pointer (the Visuals stage) plays, as the page does.
export const held = () => {
  const { previewSurface, previewInert } = document.documentElement.dataset;
  return previewSurface === 'embed' && previewInert !== 'false';
};
