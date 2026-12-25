// The parts of Design Studio, as the first picture shows them. Keep each true to its owner's README.

export type PartId = 'you' | 'agent' | 'systems' | 'prototypes' | 'home' | 'documentation' | 'modules' | 'folder';

export type Part = {
  name: string;
  /** On its tile. */
  line: string;
  /** What's inside it, on its tile. */
  holds?: string[];
  what: string;
  where: string;
  connects: { to: PartId; how: string }[];
  /** The area or journey here that shows it live. */
  map?: { to: string; label: string };
};

export const parts: Record<PartId, Part> = {
  you: {
    name: 'You',
    line: 'Set the intent, judge the result, edit directly',
    what: 'A designer or product manager who directs the work. You say what you want, try what comes back, and change things yourself wherever that is quicker: on a canvas, in a document, or with dials on a view.',
    where: 'The studio in your browser, beside your coding agent',
    connects: [
      { to: 'agent', how: 'takes your direction' },
      { to: 'prototypes', how: 'are where you try the result' },
      { to: 'documentation', how: 'has a Manual written for you' },
    ],
    map: { to: 'journeys/make-and-refine-a-prototype', label: 'Follow someone making a prototype' },
  },
  agent: {
    name: 'Your coding agent',
    line: 'Builds, organizes and checks the work',
    what: 'The agent you already use, such as Claude Code, Codex or Cursor. Design Studio doesn’t supply one. It gives yours what it needs to build well: a system to build with, and context and skills to follow.',
    where: 'Your terminal or editor, opened on the studio’s folder',
    connects: [
      { to: 'you', how: 'direct it' },
      { to: 'systems', how: 'give it real components and rules' },
      { to: 'documentation', how: 'holds its context and skills' },
      { to: 'folder', how: 'is all it needs to read and change' },
    ],
    map: { to: 'journeys/set-up-a-studio', label: 'Follow someone setting up a studio' },
  },
  systems: {
    name: 'Systems',
    line: 'What prototypes are built from',
    holds: ['Components', 'Theme', 'Assets', 'Context', 'Skills'],
    what: 'A design system, and what an agent should know to use it well. A studio can hold several, and each prototype is assigned one, so its screens are made of the real thing.',
    where: 'src/systems/<system>/',
    connects: [
      { to: 'prototypes', how: 'are built from them' },
      { to: 'agent', how: 'reads their context and skills' },
    ],
    map: { to: 'systems/map', label: 'See Systems live' },
  },
  prototypes: {
    name: 'Prototypes',
    line: 'Where ideas get made and explained',
    holds: ['Views', 'Canvases', 'Documents', 'Diagrams', 'Visuals', 'Screens'],
    what: 'One idea, with everything that belongs to it. Working views sit beside the canvases, documents and diagrams that explain them, and Overview shows them all. Visuals and Screens are file types this studio adds with its own modules.',
    where: 'src/prototypes/<person>/<prototype>/',
    connects: [
      { to: 'systems', how: 'supply their components and theme' },
      { to: 'home', how: 'leads with the best of them' },
      { to: 'modules', how: 'decide which file types they can hold' },
    ],
    map: { to: 'prototypes/map', label: 'See Prototypes live' },
  },
  home: {
    name: 'Home and sharing',
    line: 'How the work reaches people',
    holds: ['Featured', 'Search', 'Links', 'Published site'],
    what: 'Home leads with the prototypes a studio features, and search reaches everything else. Every prototype and file has its own permanent link, and the whole studio can be published as a site anyone can open.',
    where: 'Any static host, built from the folder',
    connects: [
      { to: 'prototypes', how: 'are what it shows' },
      { to: 'folder', how: 'is what it is built from' },
    ],
    map: { to: 'home/map', label: 'See Home live' },
  },
  documentation: {
    name: 'Documentation',
    line: 'What people and agents need to know',
    holds: ['Manual', 'Context', 'Skills'],
    what: 'Two halves. The Manual explains the studio to people. Context and skills guide agents: context is what to know, a skill is how to carry out a task. Each is kept by the part it describes.',
    where: 'Beside what it describes: the platform, a module or a system',
    connects: [
      { to: 'you', how: 'read the Manual' },
      { to: 'agent', how: 'follows the context and skills' },
      { to: 'modules', how: 'bring their own' },
    ],
    map: { to: 'documentation/map', label: 'See Documentation live' },
  },
  modules: {
    name: 'Modules',
    line: 'What a studio can do, switched on or off',
    holds: ['File types', 'Sections', 'Skills'],
    what: 'Every capability is a module, from Canvas to Systems. Some are required and the rest are choices in Settings. A team can write its own, as this studio did for Visuals, Screens, Media, Film and Functions.',
    where: 'src/platform/modules/, and your own in src/modules/',
    connects: [
      { to: 'prototypes', how: 'gain file types from them' },
      { to: 'documentation', how: 'gains their guidance' },
      { to: 'folder', how: 'keeps the choices, in studio.config.json' },
    ],
    map: { to: 'settings/map', label: 'See Settings live' },
  },
  folder: {
    name: 'One folder of files',
    line: 'React, Markdown, Mermaid and Excalidraw, in Git and yours to keep',
    what: 'A studio is a folder you own. Nothing lives in a database, so you can read it, change it, branch it and review it like any code. Updates to Design Studio arrive as an ordinary Git merge.',
    where: 'Your computer, and your own repository',
    connects: [
      { to: 'you', how: 'own it' },
      { to: 'agent', how: 'works in it' },
      { to: 'home', how: 'is published from it' },
    ],
    map: { to: 'journeys/hand-off-a-prototype', label: 'Follow an engineer to the source' },
  },
};
