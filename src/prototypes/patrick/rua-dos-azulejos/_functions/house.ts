// Photographs a Lisbon townhouse clad in a tile, to stand beside the newest house on the street.
import { defineFunction, FunctionError } from '@module/functions';
import { generateImage, imagePart, type Part } from './_gemini';

const LISBON_ARCHITECTURAL_ARCHETYPES = [
  '2 wide arched French balcony doors per floor with deep oxblood-red wooden shutters, ornate scrolled iron railings with terracotta geraniums, and an off-center arched timber doorway.',
  '3 tall narrow windows per floor with weathered sage-green louvered shutters, individual Juliette iron balconies, and a centered carved limestone portal with double oak doors.',
  '2 tall windows per floor with a continuous full-width wrought-iron veranda on the second story draped in bougainvillea, deep navy-blue shutters, and a fanlight transom over the entry door.',
  '3 crisp mid-century windows per floor with slim dark charcoal-slate frames, minimalist linear iron balconies, and a recessed paneled doorway with a vintage brass lantern.',
  '2 broad limestone-framed windows per floor with weathered teal wooden shutters, sculpted stone balcony corbels, potted lemon trees, and a grand arched carriage doorway on the ground floor.',
  '3 asymmetric historic Lisbon windows with sun-faded ochre-mustard shutters, delicate wrought-iron window grilles on the ground floor, and a tall painted pine entrance door.',
];

const lightMoodOf = (sunId: string) => {
  const lightMood =
      sunId === 'dawn'
        ? 'soft pastel Atlantic dawn mist and cool rose morning light'
        : sunId === 'noon'
          ? 'bright crisp high-noon Lisbon sunlight with sharp deep architectural shadows and azure sky'
          : sunId === 'dusk'
            ? 'deep twilight blue hour with warm amber glow from a wrought-iron Lisbon streetlamp and lit apartment windows'
            : 'warm late-afternoon Lisbon golden hour sunlight raking diagonally across the glazed tiles';
  return lightMood;
};

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: [],
  input(body: unknown) {
    const fields = (body ?? {}) as Record<string, unknown>;
    if (!imagePart(fields.tileDataUrl)) throw new FunctionError('Send the tile to clad the house in.');
    return {
      tileDataUrl: fields.tileDataUrl as string,
      /** The left-hand edge of the house after it, so rooflines and sidewalks meet. */
      neighborEdgeDataUrl: imagePart(fields.neighborEdgeDataUrl) ? (fields.neighborEdgeDataUrl as string) : null,
      sunId: String(fields.sunId || 'golden'),
      title: String(fields.title || 'Lisbon Azulejo').slice(0, 120),
    };
  },
  async run({ input: { tileDataUrl, neighborEdgeDataUrl, sunId, title }, secrets }) {
    const tile = imagePart(tileDataUrl);
    const neighbor = imagePart(neighborEdgeDataUrl);
    const hasNeighbor = neighbor !== null;
    const lightMood = lightMoodOf(sunId);
    const archetype =
      LISBON_ARCHITECTURAL_ARCHETYPES[Math.floor(Math.random() * LISBON_ARCHITECTURAL_ARCHETYPES.length)];
    const text = [
      'Strict orthographic, straight-on, eye-level architectural elevation photograph shot on a 35mm Leica M11 in historic Lisbon, Portugal (in the flat, dead-level architectural elevation tradition of Bernd & Hilla Becher or Wes Anderson).',
      'CRITICAL GEOMETRY & LEVEL GROUND: Perfectly horizontal ground baseline with ZERO hill slope or incline (0° tilt), perfectly vertical plumb walls with zero perspective keystone distortion. The townhouse fills 100% of the frame width edge-to-edge (its own left and right limestone corner pilasters form the exact left and right edges — ZERO slivers of neighboring buildings on either side).',
      'GROUND & ROOF ALIGNMENT (WES ANDERSON SYMMETRY): The bottom 6% of the frame is a strictly horizontal, dead-level Portuguese calçada cobblestone sidewalk running perfectly parallel to the bottom edge. The terracotta barrel-tile roof eaves MUST sit strictly horizontal at the exact top 4% to 5% of the frame with a thin slice of sky above, matching the exact height of all neighboring townhouses on the street. Do NOT add a rainwater downspout pipe on the far left or right edge.',
      hasNeighbor
        ? 'STREET CONTINUITY: The second reference image shows the left-hand edge of the townhouse that stands immediately to the right on this exact Lisbon street. Match its EXACT terracotta roofline height at the top, its EXACT flat sidewalk elevation at the bottom, its limestone plinth height, scale, and upper-left sunlight angle so both rooflines and sidewalks form one unbroken horizontal line.'
        : '',
      `The entire townhouse facade is clad edge-to-edge in THIS EXACT glazed ceramic azulejo tile pattern ("${title}") from the first reference image, faithfully repeating the motif and colors with authentic thin lime grout lines and glossy tin-glaze reflections.`,
      `DISTINCT ARCHITECTURAL CHARACTER FOR THIS HOUSE: ${archetype}`,
      `Lighting & atmosphere: ${lightMood}, raking gently from the upper-left. Natural 35mm film grain, rich depth, realistic ceramic patina, no text, no watermarks, no modern cars, no people. Nothing reaches into the frame from outside the house: no trees, branches or their shadows, no buildings or chimneys above the roof (only open sky), no loose cables, and every drainpipe runs the full height of the wall.`,
    ]
      .filter(Boolean)
      .join(' ');
    const parts = [tile, neighbor, { text }].filter((part): part is Part => part !== null);
    return { streetDataUrl: await generateImage(secrets.GEMINI_API_KEY, parts) };
  },
});
