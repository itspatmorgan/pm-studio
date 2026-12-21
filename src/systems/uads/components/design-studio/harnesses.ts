import { agentHarnesses as shared } from '@itspatmorgan/personal/design-studio/harnesses';
import antigravity from '../../assets/logos/antigravity.svg?url';

// The agents Design Studio works with. The shared kit's list is from before Cursor became Grok Build, on November 30, 2026. It kept its
// mark. Take this away once the kit has caught up.
export const agentHarnesses = [
  ...shared.map(h => (h.title === 'Cursor' ? { ...h, title: 'Grok Build' } : h)),
  { title: 'Google Antigravity', logo: antigravity },
];
