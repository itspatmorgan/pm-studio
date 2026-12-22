// Photographs a Lisbon townhouse clad in a tile, to stand beside the newest house on the street.
import { defineFunction, FunctionError } from '@module/functions';
import { PLANS } from '../_data/layouts';
import { CENTS_AN_IMAGE, generateImage, generateJson, imagePart, type Part } from './_gemini';

/** Every house on the street has this many, the ground floor included, so they all read as the same height. */
const FLOORS = 3;
/** A house with the wrong number of floors is photographed again, this many times in all. Each one costs money. */
const MOST_TRIES = 2;

const SHAPES = { narrow: '9:16', regular: '3:4', wide: '1:1' } as const;

/** How many floors a photographed house has, or null when it can't be told. */
async function countFloors(apiKey: string, photo: Part): Promise<number | null> {
  const answer = await generateJson(
    apiKey,
    'Count the floors of this house: the horizontal rows of windows or doors one above another, including the ground floor with its entrance. Return only JSON: {"floors": <whole number>}',
    [photo],
    0,
  ).catch(() => null);
  const floors = (answer as { floors?: unknown } | null)?.floors;
  return typeof floors === 'number' ? floors : null;
}

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: [],
  published: { perPass: 1, shares: [] },
  input(body: unknown) {
    const fields = (body ?? {}) as Record<string, unknown>;
    if (!imagePart(fields.tileDataUrl)) throw new FunctionError('Send the tile to clad the house in.');
    if (!imagePart(fields.elevationDataUrl)) throw new FunctionError('Send the street’s floors to build the house to.');
    return {
      /** Which plan to build it to (_data/layouts.ts). */
      planId: String(fields.planId),
      tileDataUrl: fields.tileDataUrl as string,
      /** The street's floors (_lib/elevation.ts). */
      elevationDataUrl: fields.elevationDataUrl as string,
      /** The left-hand edge of the house after it, so rooflines and sidewalks meet. */
      neighborEdgeDataUrl: imagePart(fields.neighborEdgeDataUrl) ? (fields.neighborEdgeDataUrl as string) : null,
      title: String(fields.title || 'Lisbon Azulejo').slice(0, 120),
    };
  },
  async run({ input: { planId, tileDataUrl, elevationDataUrl, neighborEdgeDataUrl, title }, secrets, spend }) {
    const plan = PLANS.find(each => each.id === planId);
    if (!plan) throw new FunctionError('Send the plan to build the house to.');
    const tile = imagePart(tileDataUrl);
    const elevation = imagePart(elevationDataUrl);
    const neighbor = imagePart(neighborEdgeDataUrl);
    const hasNeighbor = neighbor !== null;
    const text = [
      'Strict orthographic, straight-on, eye-level architectural elevation photograph shot on a 35mm Leica M11 in historic Lisbon, Portugal (in the flat, dead-level architectural elevation tradition of Bernd & Hilla Becher or Wes Anderson).',
      'CRITICAL GEOMETRY & LEVEL GROUND: Perfectly horizontal ground baseline with ZERO hill slope or incline (0° tilt), perfectly vertical plumb walls with zero perspective keystone distortion. The townhouse fills 100% of the frame width edge-to-edge (its own left and right limestone corner pilasters form the exact left and right edges — ZERO slivers of neighboring buildings on either side).',
      'GROUND & ROOF ALIGNMENT (WES ANDERSON SYMMETRY): The bottom 6% of the frame is a strictly horizontal, dead-level Portuguese calçada cobblestone sidewalk running perfectly parallel to the bottom edge. The limestone plinth at the foot of the facade meets that sidewalk in one perfectly straight horizontal line at the SAME height on the far left edge, the middle and the far right edge: no slope, no step, no wedge of extra pavement at either corner, and the door thresholds sit on that same line. The terracotta barrel-tile roof eaves MUST sit strictly horizontal at the exact top 4% to 5% of the frame with a thin slice of sky above, matching the exact height of all neighboring townhouses on the street. Do NOT add a rainwater downspout pipe on the far left or right edge.',
      `EXACTLY ${FLOORS} FLOORS (THE MOST IMPORTANT RULE): the house has ${FLOORS} floors and no more: the ground floor with the entrance door, a middle floor, and a top floor directly under the roof. That is ${FLOORS} horizontal rows of openings in total, never 4. The second reference image is a plain elevation diagram of those ${FLOORS} floors: place the roofline, the two horizontal limestone string courses between floors, and the sidewalk at its exact heights, and fill each tall floor with generously sized openings. Take only those heights from it, not its flat colors or its blank walls.`,
      hasNeighbor
        ? 'STREET CONTINUITY: The third reference image is a soft gray strip: the left-hand edge of the townhouse that stands immediately to the right on this exact Lisbon street. Use it only to line the two up. Take no tile, pattern or color from it: the tiles come only from the first image. Match its EXACT terracotta roofline height at the top, its EXACT flat sidewalk elevation at the bottom, its floor heights, its limestone plinth height, scale, and upper-left sunlight angle so both rooflines and sidewalks form one unbroken horizontal line.'
        : '',
      `The entire townhouse facade is clad edge-to-edge in THIS EXACT glazed ceramic azulejo tile pattern ("${title}") from the first reference image, faithfully repeating the motif and colors with authentic thin lime grout lines and glossy tin-glaze reflections.`,
      `THE LAYOUT OF THIS HOUSE, WHICH MUST BE CLEARLY DIFFERENT FROM ITS NEIGHBOR’S: ${plan.asks} Choose one weathered paint color for its shutters and door that suits the tile.`,
      `Lighting & atmosphere: warm late-afternoon Lisbon golden hour sunlight raking diagonally across the glazed tiles, gently from the upper-left. Every lamp is off. Natural 35mm film grain, rich depth, realistic ceramic patina, no text, no watermarks, no modern cars, no people. Nothing reaches into the frame from outside the house: no trees, branches or their shadows, no buildings or chimneys above the roof (only open sky), no loose cables, no street lamps or lanterns on the corner pilasters, and every drainpipe runs the full height of the wall.`,
    ]
      .filter(Boolean)
      .join(' ');
    const parts = [tile, elevation, neighbor, { text }].filter((part): part is Part => part !== null);
    for (let tries = 0; tries < MOST_TRIES; tries++) {
      await spend(CENTS_AN_IMAGE);
      const streetDataUrl = await generateImage(secrets.GEMINI_API_KEY, parts, SHAPES[plan.width]);
      const floors = await countFloors(secrets.GEMINI_API_KEY, imagePart(streetDataUrl)!);
      // A count that fails doesn't throw away a house that's already paid for.
      if (floors === null || floors === FLOORS) return { streetDataUrl };
    }
    throw new FunctionError(`The house came back without ${FLOORS} floors, so it wouldn’t fit the street. Try again.`, 502);
  },
});
