// @module/functions while Functions is off (README.md): views still load, and a call says why it can't run.
import { FunctionError } from './define.ts';

export { defineFunction, FunctionError, type FunctionContext, type StudioFunction } from './define.ts';
export type { Pass } from './manage.ts';

const off = async (): Promise<never> => {
  throw new FunctionError('Turn on Functions in Studio settings to use this.', 501);
};
export const callFunction: typeof import('./call.ts').callFunction = off;
export const passStatus: typeof import('./call.ts').passStatus = async () => null;
export const sharedFiles: typeof import('./call.ts').sharedFiles = async () => [];
export const sharedFileUrl: typeof import('./call.ts').sharedFileUrl = () => '';
export const keepPass: typeof import('./pass.ts').keepPass = () => {};
export const savedOnline: typeof import('./manage.ts').savedOnline = async () => [];
export const removeOnline: typeof import('./manage.ts').removeOnline = off;
export const passes: typeof import('./manage.ts').passes = off;
export const makePass: typeof import('./manage.ts').makePass = off;
export const switchPass: typeof import('./manage.ts').switchPass = off;
