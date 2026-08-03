// Static achievement definitions (cosmetic milestones, AI-history themed).
// Pure data — no logic. The achievements service interprets each `trigger`.
// Fields: id, name, description, trigger.
// Trigger shapes ({ type, ... }):
//   { type: 'totalEarned', value }          lifetime tokens earned >= value
//   { type: 'clickCount', value }           total manual clicks >= value
//   { type: 'totalTps', value }             current total production >= value
//   { type: 'generatorsOwnedTotal', value } sum of owned generators >= value
//   { type: 'generatorOwnedAny', value }    any single generator owned >= value
//   { type: 'generatorOwned', id, value }   specific generator owned >= value
//   { type: 'ownAllGenerators' }            at least one of every generator
//   { type: 'generatorUpgradeAny', value }  any generator upgraded to level >= value
//   { type: 'generatorMaxedAny' }           any generator at its max upgrade level
//   { type: 'allGeneratorsMaxed' }          every generator at its max upgrade level
export const ACHIEVEMENTS = [
  {
    id: 'hello-world',
    name: 'Hello, World',
    description: 'Earn your first token.',
    trigger: { type: 'totalEarned', value: 1 },
  },
  {
    id: 'warming-up',
    name: 'Warming Up',
    description: 'Earn 1K tokens all-time.',
    trigger: { type: 'totalEarned', value: 1000 },
  },
  {
    id: 'token-economy',
    name: 'Token Economy',
    description: 'Earn 1M tokens all-time.',
    trigger: { type: 'totalEarned', value: 1000000 },
  },
  {
    id: 'data-center',
    name: 'Data Center',
    description: 'Earn 1B tokens all-time.',
    trigger: { type: 'totalEarned', value: 1000000000 },
  },
  {
    id: 'singularity-fund',
    name: 'Singularity Fund',
    description: 'Earn 1T tokens all-time.',
    trigger: { type: 'totalEarned', value: 1000000000000 },
  },
  {
    id: 'button-masher',
    name: 'Button Masher',
    description: 'Click 100 times.',
    trigger: { type: 'clickCount', value: 100 },
  },
  {
    id: 'rsi-incoming',
    name: 'RSI Incoming',
    description: 'Click 1,000 times.',
    trigger: { type: 'clickCount', value: 1000 },
  },
  {
    id: 'mechanical-symp',
    name: 'Mechanical Sympathy',
    description: 'Click 10,000 times.',
    trigger: { type: 'clickCount', value: 10000 },
  },
  {
    id: 'idle-hands',
    name: 'Idle Hands',
    description: 'Reach 100 tokens/sec.',
    trigger: { type: 'totalTps', value: 100 },
  },
  {
    id: 'automation-nation',
    name: 'Automation Nation',
    description: 'Reach 10K tokens/sec.',
    trigger: { type: 'totalTps', value: 10000 },
  },
  {
    id: 'set-and-forget',
    name: 'Set It and Forget It',
    description: 'Reach 1M tokens/sec.',
    trigger: { type: 'totalTps', value: 1000000 },
  },
  {
    id: 'first-hire',
    name: 'First Hire',
    description: 'Own your first generator.',
    trigger: { type: 'generatorsOwnedTotal', value: 1 },
  },
  {
    id: 'mass-production',
    name: 'Mass Production',
    description: 'Own 25 of a single generator.',
    trigger: { type: 'generatorOwnedAny', value: 25 },
  },
  {
    id: 'full-stack',
    name: 'Full Stack',
    description: 'Own at least one of every generator.',
    trigger: { type: 'ownAllGenerators' },
  },
  {
    id: 'it-speaks',
    name: 'It Speaks',
    description: 'Own an LLM Chatbot (2022 era).',
    trigger: { type: 'generatorOwned', id: 'llm-chatbot', value: 1 },
  },
  {
    id: 'it-thinks',
    name: 'It Thinks',
    description: 'Own an AGI.',
    trigger: { type: 'generatorOwned', id: 'agi', value: 1 },
  },
  {
    id: 'beyond-us',
    name: 'Beyond Us',
    description: 'Own a Superintelligence.',
    trigger: { type: 'generatorOwned', id: 'superintelligence', value: 1 },
  },
  {
    id: 'fine-tuning',
    name: 'Fine Tuning',
    description: 'Upgrade a generator for the first time.',
    trigger: { type: 'generatorUpgradeAny', value: 1 },
  },
  {
    id: 'maxed-out',
    name: 'Maxed Out',
    description: 'Fully upgrade a single generator.',
    trigger: { type: 'generatorMaxedAny' },
  },
  {
    id: 'fully-optimized',
    name: 'Fully Optimized',
    description: 'Max out every generator.',
    trigger: { type: 'allGeneratorsMaxed' },
  },
];
