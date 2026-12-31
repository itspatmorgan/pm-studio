// What a video keeps in its prototype's hosted-media/, which Media uploads: what's listed there, and Media's own commands.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { moduleEnabled } from '#studio/server';
import { ROOT, videoOfFolder } from './workspace.ts';

/** The most Media takes in one file. */
export const MOST = 100 * 1000 * 1000;

export const hostedOf = (dir: string) => path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype, 'hosted-media');

/** Media by its command, since a module can't import another that can be removed. */
export const media = (...args: string[]) => promisify(execFile)('pnpm', ['--silent', 'media', ...args], { cwd: ROOT });

/** What went wrong with one of its commands. */
export const saidBy = (error: unknown) => ((error as { stderr?: string }).stderr || (error as Error).message).trim();

/** The files the cloud has in one folder of hosted-media/, from the list Media keeps in Git: their paths in that folder. */
export function listedIn(dir: string, folder: string): string[] {
  const list = path.join(hostedOf(dir), 'media.json');
  if (!moduleEnabled('media') || !fs.existsSync(list)) return [];
  const { files } = JSON.parse(fs.readFileSync(list, 'utf8')) as { files: Record<string, unknown> };
  return Object.keys(files).flatMap(name => (name.startsWith(`${folder}/`) ? [name.slice(folder.length + 1)] : []));
}
