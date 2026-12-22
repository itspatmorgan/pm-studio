// @module/functions while Functions is off (README.md): views still load, and a call says why it can't run.
import { FunctionError } from './define.ts';

export { defineFunction, FunctionError, type FunctionContext, type StudioFunction } from './define.ts';

export const savedOnline: typeof import('./call.ts').savedOnline = async () => [];

export const callFunction: typeof import('./call.ts').callFunction = async () => {
  throw new FunctionError('Turn on Functions in Studio settings to use this.', 501);
};
