// Where visuals are kept: in prototypes (src/prototypes/<person>/<id>/), and, until the last project has moved into one, in
// the module's own section (src/visuals/<id>/). A project's ID is its folder's path under either, so an ID with a person in
// it is a prototype's. Plain functions, so the build, the routes, the command line and the browser share them.

/** Whether a project is a prototype, from its ID: "samples/launch" is, "launch" is one of the section's. */
export const isPrototype = (project: string) => project.includes('/');

/** A project's folder in the repository, from its ID. */
export const projectDir = (project: string) => `src/${isPrototype(project) ? 'prototypes' : 'visuals'}/${project}`;
