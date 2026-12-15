import type { ModuleCheck } from '#studio/module';
import { functionProblems } from './files.ts';

const check: ModuleCheck = ({ root }) => functionProblems(root);
export default check;
