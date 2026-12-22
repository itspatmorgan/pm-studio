// Paints a new azulejo from a motif, a sketch, or both, in one or two of the street's traditions, and writes its title,
// note and palette.
import { defineFunction, FunctionError } from '@module/functions';
import { colorName, inWords, isHex, MOST_COLORS } from '../_data/colors';
import { paintsPictures } from '../_data/painted';
import { CENTS_AN_IMAGE, generateImage, generateJson, imagePart, type Part } from './_gemini';

const ERA_ART_DIRECTION: Record<string, string> = {
  'hispano-moresque':
    'Early 16th-century Hispano-Moresque aresta azulejo of the kind made in Seville for the palace at Sintra: Islamic geometric interlace and eight-pointed stars, copper green, honey amber, cobalt and near-black manganese glazes pooled in cells between fine raised clay ridges on off-white tin glaze.',
  'ponta-de-diamante-alfama':
    '17th-century Lisbon Ponta de Diamante molded relief azulejo: sculpted faceted emerald-green copper glaze pyramids and warm ivory tin-glaze corner bosses, crisp geometric symmetry.',
  'azul-e-branco':
    'Early 18th-century Portuguese blue-and-white azulejo: cobalt blue only, brushed freehand in varied washes on milky tin-white glaze, with lively Baroque drawing, open white space and small corner motifs.',
  'pombaline-bica':
    '1755 Pombaline reconstruction Padrão azulejo from Real Fábrica do Rato: luminous Lisbon cobalt blue, subtle manganese plum, and pale antimony yellow hand-brushed on warm tin-white glaze, radial compass star geometry whose corners join seamlessly with adjacent tiles.',
  'estampilha-camelia-lapa':
    '1880s Lisbon Estampilha Camélia botanical azulejo: crisp oiled-paper stencil brushwork in deep cobalt blue and soft indigo on warm ivory tin glaze, symmetrical camellia rosette and woven corner lattice.',
  'viuva-lamego-intendente':
    '1895 Viúva Lamego polychrome Aresta azulejo: vibrant antimony ochre gold, copper teal, cobalt blue, and terracotta red glazes separated by fine raised clay ridges in an ornate Neo-Moresque floral star.',
  'maria-keil-modernist':
    '1960s Maria Keil Lisbon Metro modernist azulejo: bold mid-century satin ceramic abstraction with clean geometric arcs, split half-discs, cerulean blue, slate, sea glass, and warm off-white glaze.',
};

type Swatch = { name: string; mineral: string; hex: string };

const FALLBACK_PALETTE: Swatch[] = [
  { name: 'Lisbon Cobalt', mineral: 'Cobalt oxide · CoO', hex: '#1B468F' },
  { name: 'Tin White', mineral: 'Stannic oxide · SnO₂', hex: '#F4EFE2' },
  { name: 'Antimony Ochre', mineral: 'Antimony yellow · Sb₂O₃', hex: '#D29327' },
];

const isSwatch = (value: unknown): value is Swatch => {
  const swatch = value as Partial<Swatch> | null;
  return [swatch?.name, swatch?.mineral, swatch?.hex].every(field => typeof field === 'string');
};

// The tile is the point; a title and note that don't come back get plain ones.
async function writeNote(apiKey: string, prompt: string, motif: string) {
  const fallback = {
    title: motif ? motif.slice(0, 32) : 'Azulejo de Lisboa',
    curatorNote: 'Synthesized in mineral oxides on warm tin glaze, honoring centuries of Lisbon architectural craft.',
    palette: FALLBACK_PALETTE,
  };
  try {
    const note = (await generateJson(apiKey, prompt)) as Record<string, unknown>;
    if (!note.title || !note.curatorNote) return fallback;
    const palette = Array.isArray(note.palette) ? note.palette.filter(isSwatch).slice(0, 4) : [];
    return {
      title: String(note.title),
      curatorNote: String(note.curatorNote),
      palette: palette.length ? palette : FALLBACK_PALETTE,
    };
  } catch {
    return fallback;
  }
}

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: [],
  published: { perPass: 1, shares: [] },
  input(body: unknown) {
    const fields = (body ?? {}) as Record<string, unknown>;
    const text = (value: unknown, most: number) => (typeof value === 'string' ? value.trim().slice(0, most) : '');
    const sketchDataUrl = fields.sketchDataUrl ?? null;
    if (sketchDataUrl !== null && !imagePart(sketchDataUrl)) throw new FunctionError('That sketch can’t be read.');
    return {
      prompt: text(fields.prompt, 400),
      primaryEraId: text(fields.primaryEraId, 64) || 'pombaline-bica',
      fusionEraId: text(fields.fusionEraId, 64) || null,
      reliefMode: fields.reliefMode === 'aresta' ? ('aresta' as const) : ('majolica' as const),
      colors: Array.isArray(fields.colors) ? fields.colors.filter(isHex).slice(0, MOST_COLORS) : [],
      sketchDataUrl: sketchDataUrl as string | null,
    };
  },
  async run({ input, secrets, spend }) {
    await spend(CENTS_AN_IMAGE);
    const { prompt: promptText, primaryEraId, fusionEraId, reliefMode, colors, sketchDataUrl } = input;
    const primaryStyle = ERA_ART_DIRECTION[primaryEraId] || ERA_ART_DIRECTION['pombaline-bica'];
    const fusionStyle = fusionEraId && fusionEraId !== primaryEraId ? ERA_ART_DIRECTION[fusionEraId] : null;

    const styleDirective = fusionStyle
      ? `Fuse two Portuguese ceramic traditions harmoniously: (${primaryStyle}) blended with (${fusionStyle}).`
      : `Honor this authentic Portuguese ceramic tradition: ${primaryStyle}`;

    // Named as well as coded: the model follows "cobalt" more closely than a hex code alone.
    const paletteDirective = colors.length
      ? `COLOR PALETTE OVERRIDE (THIS REPLACES THE TRADITION'S USUAL COLORS): paint with only these glaze colors, each clearly visible: ${inWords(colors.map(hex => `${colorName(hex)} (${hex})`))}. Use lighter and darker washes of them on white tin glaze, and no other hues.`
      : '';

    const reliefDirective =
      reliefMode === 'aresta'
        ? 'Use raised clay aresta ridges separating pooled glossy mineral glazes.'
        : 'Use hand-brushed flat majólica mineral oxides on luminous tin-white glaze with a delicate bleed at the edges.';

    const sparkDirective = promptText
      ? `HERO MOTIF (MAKE THIS CLEARLY RECOGNIZABLE & CENTRAL TO THE DESIGN): "${promptText}". Let this subject genuinely shape the tile's visual composition, forms, and silhouette — do NOT bury it inside a generic star unless the motif calls for it.`
      : sketchDataUrl
        ? 'Interpret the rough gestural sketch into a bold, distinctive Portuguese azulejo composition.'
        : paintsPictures([primaryEraId, fusionEraId ?? ''])
          ? 'Choose one subject from Portuguese life or nature and paint a distinctive picture of it.'
          : 'Invent a bold, distinctive contemporary Lisbon architectural azulejo pattern, with no pictures of objects, animals or people.';

    const imagePrompt = [
      'Create an orthographic, completely flat, straight-on top-down studio photograph of ONE single square Portuguese ceramic azulejo tile filling 100% of the square frame edge-to-edge.',
      'CRITICAL FRAMING RULES: Zero perspective angle, zero drop shadow, zero wooden table or background margin, zero grout border outside the tile. The painted glaze pattern must reach all four edges cleanly so it repeats harmoniously when tiled across a Lisbon building facade.',
      sparkDirective,
      `Ceramic technique & era sensibility: ${styleDirective}`,
      paletteDirective,
      reliefDirective,
      'Authentic hand-crafted ceramic materiality: rich mineral pigment brushwork, fine natural glaze pooling, museum-grade Lisbon tile craft. No text, no watermarks, no modern UI frames.',
    ]
      .filter(Boolean)
      .join(' ');

    const curatorPrompt = [
      'You are a ceramicist and design historian in Lisbon commenting on a NEW contemporary AI-assisted azulejo remix created today by a visitor.',
      'CRITICAL HONESTY RULE: Never claim this tile is a genuine historical artifact or was made in a past century. Clearly describe it as a contemporary creation/remix inspired by the historical tradition(s) below.',
      styleDirective,
      paletteDirective,
      promptText ? `Visitor motif / spark: "${promptText}".` : '',
      sketchDataUrl ? 'They also drew a loose gestural sketch as the structural seed.' : '',
      'Return ONLY valid JSON (no markdown fences) with this exact shape:',
      '{"title":"2 to 4 word poetic Portuguese or English tile title","curatorNote":"Exactly 2 short, plain sentences, at most 35 words in all: what the tile shows and which tradition it follows, and that it is a new design. Do not mention AI, today, or who made it.","palette":[{"name":"Mineral name","mineral":"Raw mineral source e.g. Cobalt oxide","hex":"#1B468F"},{"name":"...","mineral":"...","hex":"#..."},{"name":"...","mineral":"...","hex":"#..."}]}',
    ]
      .filter(Boolean)
      .join('\n');

    const sketch = imagePart(sketchDataUrl);
    const parts: Part[] = sketch ? [sketch, { text: imagePrompt }] : [{ text: imagePrompt }];
    const [imageDataUrl, note] = await Promise.all([
      generateImage(secrets.GEMINI_API_KEY, parts),
      writeNote(secrets.GEMINI_API_KEY, curatorPrompt, promptText),
    ]);
    return { imageDataUrl, ...note };
  },
});
