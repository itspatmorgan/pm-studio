import fs from 'node:fs';
import path from 'node:path';

/**
 * Reads GEMINI_API_KEY from process.env or the gitignored .env.local file at repo root.
 * Runs exclusively in Vite's Node dev server — the key never enters the client bundle.
 */
function readGeminiKey(rootDir) {
  if (process.env.GEMINI_API_KEY?.trim()) return process.env.GEMINI_API_KEY.trim();
  const candidates = [
    path.join(process.cwd(), '.env.local'),
    path.join(rootDir, '.env.local'),
    path.resolve(rootDir, '..', '.env.local'),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^GEMINI_API_KEY\s*=\s*(.+)$/m);
    if (match && match[1].trim()) {
      return match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return null;
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

const ERA_ART_DIRECTION = {
  'ponta-de-diamante-alfama':
    '17th-century Lisbon Ponta de Diamante molded relief azulejo: sculpted faceted emerald-green copper glaze pyramids and warm ivory tin-glaze corner bosses, crisp geometric symmetry.',
  'pombaline-bica':
    '1755 Pombaline reconstruction Padrão azulejo from Real Fábrica do Rato: luminous Lisbon cobalt blue, subtle manganese plum, and pale antimony yellow hand-brushed on warm tin-white glaze, radial compass star geometry whose corners join seamlessly with adjacent tiles.',
  'estampilha-camelia-lapa':
    '1880s Lisbon Estampilha Camélia botanical azulejo: crisp oiled-paper stencil brushwork in deep cobalt blue and soft indigo on warm ivory tin glaze, symmetrical camellia rosette and woven corner lattice.',
  'viuva-lamego-intendente':
    '1895 Viúva Lamego polychrome Aresta azulejo: vibrant antimony ochre gold, copper teal, cobalt blue, and terracotta red glazes separated by fine raised clay ridges in an ornate Neo-Moresque floral star.',
  'maria-keil-modernist':
    '1960s Maria Keil Lisbon Metro modernist azulejo: bold mid-century satin ceramic abstraction with clean geometric arcs, split half-discs, cerulean blue, slate, sea glass, and warm off-white glaze.',
};

const LISBON_ARCHITECTURAL_ARCHETYPES = [
  '2 wide arched French balcony doors per floor with deep oxblood-red wooden shutters, ornate scrolled iron railings with terracotta geraniums, and an off-center arched timber doorway.',
  '3 tall narrow windows per floor with weathered sage-green louvered shutters, individual Juliette iron balconies, and a centered carved limestone portal with double oak doors.',
  '2 tall windows per floor with a continuous full-width wrought-iron veranda on the second story draped in bougainvillea, deep navy-blue shutters, and a fanlight transom over the entry door.',
  '3 crisp mid-century windows per floor with slim dark charcoal-slate frames, minimalist linear iron balconies, and a recessed paneled doorway with a vintage brass lantern.',
  '2 broad limestone-framed windows per floor with weathered teal wooden shutters, sculpted stone balcony corbels, potted lemon trees, and a grand arched carriage doorway on the ground floor.',
  '3 asymmetric historic Lisbon windows with sun-faded ochre-mustard shutters, delicate wrought-iron window grilles on the ground floor, and a tall painted pine entrance door.',
];

/**
 * Local Vite dev middleware for POST /api/azulejo.
 * Calls Gemini Nano Banana 3 (tile artwork) + Gemini 3.8 Flash (curator metadata) in parallel.
 */
export default function azulejoApiPlugin() {
  let rootDir = process.cwd();

  return {
    name: 'azulejo-local-gemini-api',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      // Photorealistic Lisbon street architectural staging via Gemini Nano Banana 3
      server.middlewares.use('/api/azulejo/street', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        const apiKey = readGeminiKey(rootDir);
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'GEMINI_API_KEY is missing in .env.local' }));
          return;
        }
        try {
          const body = await readJsonBody(req);
          const tileDataUrl = typeof body.tileDataUrl === 'string' ? body.tileDataUrl : '';
          const neighborEdgeDataUrl = typeof body.neighborEdgeDataUrl === 'string' ? body.neighborEdgeDataUrl : '';
          const sunId = String(body.sunId || 'golden');
          const title = String(body.title || 'Lisbon Azulejo');

          const lightMood =
            sunId === 'dawn'
              ? 'soft pastel Atlantic dawn mist and cool rose morning light'
              : sunId === 'noon'
                ? 'bright crisp high-noon Lisbon sunlight with sharp deep architectural shadows and azure sky'
                : sunId === 'dusk'
                  ? 'deep twilight blue hour with warm amber glow from a wrought-iron Lisbon streetlamp and lit apartment windows'
                  : 'warm late-afternoon Lisbon golden hour sunlight raking diagonally across the glazed tiles with dappled jacaranda tree shadows';

          const parts = [];
          if (tileDataUrl.startsWith('data:image/')) {
            const commaIdx = tileDataUrl.indexOf(',');
            const mimeMatch = tileDataUrl.slice(0, commaIdx).match(/^data:(image\/[a-zA-Z0-9+.-]+);base64$/);
            parts.push({
              inlineData: {
                mimeType: mimeMatch ? mimeMatch[1] : 'image/png',
                data: tileDataUrl.slice(commaIdx + 1),
              },
            });
          }

          const hasNeighbor = neighborEdgeDataUrl.startsWith('data:image/');
          if (hasNeighbor) {
            const commaIdx = neighborEdgeDataUrl.indexOf(',');
            const mimeMatch = neighborEdgeDataUrl.slice(0, commaIdx).match(/^data:(image\/[a-zA-Z0-9+.-]+);base64$/);
            parts.push({
              inlineData: {
                mimeType: mimeMatch ? mimeMatch[1] : 'image/jpeg',
                data: neighborEdgeDataUrl.slice(commaIdx + 1),
              },
            });
          }

          const archetype =
            LISBON_ARCHITECTURAL_ARCHETYPES[Math.floor(Math.random() * LISBON_ARCHITECTURAL_ARCHETYPES.length)];

          parts.push({
            text: [
              'Strict orthographic, straight-on, eye-level architectural elevation photograph shot on a 35mm Leica M11 in historic Lisbon, Portugal (in the flat, dead-level architectural elevation tradition of Bernd & Hilla Becher or Wes Anderson).',
              'CRITICAL GEOMETRY & LEVEL GROUND: Perfectly horizontal ground baseline with ZERO hill slope or incline (0° tilt), perfectly vertical plumb walls with zero perspective keystone distortion. The townhouse fills 100% of the frame width edge-to-edge (its own left and right limestone corner pilasters form the exact left and right edges — ZERO slivers of neighboring buildings on either side).',
              'GROUND & ROOF ALIGNMENT (WES ANDERSON SYMMETRY): The bottom 6% of the frame is a strictly horizontal, dead-level Portuguese calçada cobblestone sidewalk running perfectly parallel to the bottom edge. The terracotta barrel-tile roof eaves MUST sit strictly horizontal at the exact top 4% to 5% of the frame with a thin slice of sky above, matching the exact height of all neighboring townhouses on the street. Do NOT add a rainwater downspout pipe on the far left or right edge.',
              hasNeighbor
                ? 'STREET CONTINUITY: The second reference image shows the right-hand edge of the adjacent neighboring townhouse on this exact Lisbon street. Match its EXACT terracotta roofline height at the top, its EXACT flat sidewalk elevation at the bottom, its limestone plinth height, scale, and upper-left sunlight angle so both rooflines and sidewalks form one unbroken horizontal line.'
                : '',
              `The entire townhouse facade is clad edge-to-edge in THIS EXACT glazed ceramic azulejo tile pattern ("${title}") from the first reference image, faithfully repeating the motif and colors with authentic thin lime grout lines and glossy tin-glaze reflections.`,
              `DISTINCT ARCHITECTURAL CHARACTER FOR THIS HOUSE: ${archetype}`,
              `Lighting & atmosphere: ${lightMood}, raking gently from the upper-left. Natural 35mm film grain, rich depth, realistic ceramic patina, no text, no watermarks, no modern cars, no people.`,
            ]
              .filter(Boolean)
              .join(' '),
          });

          const imgRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-nano-banana-3:generateContent?key=${encodeURIComponent(apiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts }],
                generationConfig: { responseModalities: ['IMAGE'] },
              }),
            },
          );
          const imgJson = await imgRes.json();
          if (!imgRes.ok) {
            throw new Error(imgJson?.error?.message || `Street staging failed (${imgRes.status})`);
          }

          let streetDataUrl = null;
          for (const cand of imgJson?.candidates || []) {
            for (const part of cand?.content?.parts || []) {
              const inline = part.inlineData || part.inline_data;
              if (inline?.data) {
                streetDataUrl = `data:${inline.mimeType || inline.mime_type || 'image/png'};base64,${inline.data}`;
                break;
              }
            }
            if (streetDataUrl) break;
          }
          if (!streetDataUrl) throw new Error('Model returned no street photograph.');

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ streetDataUrl }));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Street staging failed' }));
        }
      });

      server.middlewares.use('/api/azulejo', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const apiKey = readGeminiKey(rootDir);
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'GEMINI_API_KEY is missing in .env.local' }));
          return;
        }

        try {
          const body = await readJsonBody(req);
          const promptText = String(body.prompt || '').trim();
          const primaryEraId = String(body.primaryEraId || 'pombaline-bica');
          const fusionEraId = body.fusionEraId ? String(body.fusionEraId) : null;
          const reliefMode = body.reliefMode === 'aresta' ? 'aresta' : 'majolica';
          const paletteMood = typeof body.paletteMood === 'string' ? body.paletteMood : 'match';
          const creatorName = typeof body.creatorName === 'string' ? body.creatorName.trim().slice(0, 32) : '';
          const sketchDataUrl = typeof body.sketchDataUrl === 'string' ? body.sketchDataUrl : null;

          const primaryStyle = ERA_ART_DIRECTION[primaryEraId] || ERA_ART_DIRECTION['pombaline-bica'];
          const fusionStyle = fusionEraId && fusionEraId !== primaryEraId ? ERA_ART_DIRECTION[fusionEraId] : null;

          const styleDirective = fusionStyle
            ? `Fuse two Portuguese ceramic traditions harmoniously: (${primaryStyle}) blended with (${fusionStyle}).`
            : `Honor this authentic Portuguese ceramic tradition: ${primaryStyle}`;

          const paletteDirective =
            paletteMood === 'cobalt'
              ? 'COLOR PALETTE OVERRIDE: Render exclusively in classic Portuguese Azul e Branco — luminous cobalt blue and deep indigo on warm tin-white glaze.'
              : paletteMood === 'emerald'
                ? 'COLOR PALETTE OVERRIDE: Render in rich copper emerald green, deep pine, and warm ivory tin-glaze.'
                : paletteMood === 'ochre'
                  ? 'COLOR PALETTE OVERRIDE: Render in sunlit Lisbon antimony ochre gold, warm terracotta, and manganese brown on ivory tin-glaze.'
                  : paletteMood === 'polychrome'
                    ? 'COLOR PALETTE OVERRIDE: Render in vibrant polychrome mineral oxides — cobalt blue, antimony gold, copper teal, and iron terracotta on ivory tin-glaze.'
                    : '';

          const reliefDirective =
            reliefMode === 'aresta'
              ? 'Use raised clay aresta ridges separating pooled glossy mineral glazes.'
              : 'Use hand-brushed flat majólica mineral oxides on luminous tin-white glaze with delicate cobalt bleed.';

          const sparkDirective = promptText
            ? `HERO MOTIF (MAKE THIS CLEARLY RECOGNIZABLE & CENTRAL TO THE DESIGN): "${promptText}". Let this subject genuinely shape the tile's visual composition, forms, and silhouette — do NOT bury it inside a generic star unless the motif calls for it.`
            : sketchDataUrl
              ? 'Interpret the rough gestural sketch into a bold, distinctive Portuguese azulejo composition.'
              : 'Invent a bold, distinctive contemporary Lisbon architectural azulejo pattern.';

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

          const imageParts = [{ text: imagePrompt }];
          if (sketchDataUrl && sketchDataUrl.startsWith('data:image/')) {
            const commaIdx = sketchDataUrl.indexOf(',');
            if (commaIdx > 0) {
              const mimeMatch = sketchDataUrl.slice(0, commaIdx).match(/^data:(image\/[a-zA-Z0-9+.-]+);base64$/);
              const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
              const base64Data = sketchDataUrl.slice(commaIdx + 1);
              imageParts.unshift({ inlineData: { mimeType, data: base64Data } });
            }
          }

          const curatorPrompt = [
            'You are a ceramicist and design historian in Lisbon commenting on a NEW contemporary AI-assisted azulejo remix created today by a visitor.',
            'CRITICAL HONESTY RULE: Never claim this tile is a genuine historical artifact or was made in a past century. Clearly describe it as a contemporary creation/remix inspired by the historical tradition(s) below.',
            styleDirective,
            paletteDirective,
            promptText ? `Visitor motif / spark: "${promptText}".` : '',
            creatorName ? `Created by: ${creatorName}.` : '',
            sketchDataUrl ? 'They also drew a loose gestural sketch as the structural seed.' : '',
            'Return ONLY valid JSON (no markdown fences) with this exact shape:',
            '{"title":"2 to 4 word poetic Portuguese or English tile title","curatorNote":"Exactly 2 concise, evocative sentences clearly framing this as a new contemporary remix — explaining how it reimagines the visitor\'s motif through the chosen Portuguese ceramic tradition.","palette":[{"name":"Mineral name","mineral":"Raw mineral source e.g. Cobalt oxide","hex":"#1B468F"},{"name":"...","mineral":"...","hex":"#..."},{"name":"...","mineral":"...","hex":"#..."}]}',
          ]
            .filter(Boolean)
            .join('\n');

          // Run Nano Banana 3 (tile artwork) + Gemini 3.8 Flash (curator metadata) in parallel
          const [imgRes, metaRes] = await Promise.all([
            fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-nano-banana-3:generateContent?key=${encodeURIComponent(apiKey)}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ role: 'user', parts: imageParts }],
                  generationConfig: {
                    responseModalities: ['IMAGE'],
                  },
                }),
              },
            ),
            fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ role: 'user', parts: [{ text: curatorPrompt }] }],
                  generationConfig: {
                    responseMimeType: 'application/json',
                    temperature: 0.7,
                  },
                }),
              },
            ),
          ]);

          const imgJson = await imgRes.json();
          if (!imgRes.ok) {
            throw new Error(imgJson?.error?.message || `Nano Banana 3 failed (${imgRes.status})`);
          }

          // Extract generated image part
          let imageDataUrl = null;
          const candidates = imgJson?.candidates || [];
          for (const cand of candidates) {
            for (const part of cand?.content?.parts || []) {
              const inline = part.inlineData || part.inline_data;
              if (inline?.data) {
                const mime = inline.mimeType || inline.mime_type || 'image/png';
                imageDataUrl = `data:${mime};base64,${inline.data}`;
                break;
              }
            }
            if (imageDataUrl) break;
          }

          if (!imageDataUrl) {
            throw new Error('Model returned no image data.');
          }

          // Parse curator metadata with graceful fallback
          let meta = {
            title: promptText ? promptText.slice(0, 32) : 'Azulejo de Lisboa',
            curatorNote:
              'Synthesized in mineral oxides on warm tin glaze, honoring centuries of Lisbon architectural craft.',
            palette: [
              { name: 'Lisbon Cobalt', mineral: 'Cobalt oxide · CoO', hex: '#1B468F' },
              { name: 'Tin White', mineral: 'Stannic oxide · SnO₂', hex: '#F4EFE2' },
              { name: 'Antimony Ochre', mineral: 'Antimony yellow · Sb₂O₃', hex: '#D29327' },
            ],
          };

          if (metaRes.ok) {
            try {
              const metaJson = await metaRes.json();
              const text = metaJson?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                const parsed = JSON.parse(text);
                if (parsed?.title && parsed?.curatorNote) {
                  meta = {
                    title: String(parsed.title),
                    curatorNote: String(parsed.curatorNote),
                    palette: Array.isArray(parsed.palette) && parsed.palette.length ? parsed.palette.slice(0, 4) : meta.palette,
                  };
                }
              }
            } catch {
              // Keep graceful fallback metadata
            }
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              imageDataUrl,
              title: meta.title,
              curatorNote: meta.curatorNote,
              palette: meta.palette,
              model: 'gemini-nano-banana-3',
            }),
          );
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Tile generation failed' }));
        }
      });
    },
  };
}
