// The folders that may hold visuals (places.ts), read from disk.
import fs from 'node:fs';
import path from 'node:path';
import { projectDir } from '../places.ts';

const FOLDER = /^[a-z0-9][a-z0-9-]*$/;
const foldersIn = (dir: string) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter(entry => entry.isDirectory() && FOLDER.test(entry.name))
        .map(entry => entry.name)
        .sort((a, b) => a.localeCompare(b))
    : [];

/** Every project's ID in the studio at `root`: the section's, then every prototype. */
export const projectIds = (root: string): string[] => {
  const prototypes = path.join(root, 'src', 'prototypes');
  return [
    ...foldersIn(path.join(root, 'src', 'visuals')),
    ...foldersIn(prototypes).flatMap(person => foldersIn(path.join(prototypes, person)).map(id => `${person}/${id}`)),
  ];
};

/** A project's folder on this computer. */
export const projectPath = (root: string, project: string) => path.join(root, projectDir(project));

/** The project a file is directly in, or null for any other file. */
export const projectOf = (root: string, file: string): string | null => {
  const [section, ...id] = path.relative(path.join(root, 'src'), path.dirname(file)).split(path.sep);
  const project = id.join('/');
  return (section === 'visuals' && id.length === 1) || (section === 'prototypes' && id.length === 2) ? project : null;
};
