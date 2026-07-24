import type { RectDefinition } from "./sunnyTrail";

export const WORDWOOD_WIDTH = 7500;
export const WORDWOOD_HEIGHT = 950;
export const TOTAL_WORD_LEAVES = 18;

export const forestPlatforms: RectDefinition[] = [
  { x: 0, y: 720, width: 850, height: 230 },
  { x: 1010, y: 720, width: 740, height: 230 },
  { x: 1900, y: 720, width: 500, height: 230 },
  { x: 2400, y: 650, width: 560, height: 28 },
  { x: 2960, y: 720, width: 820, height: 230 },
  { x: 3940, y: 720, width: 540, height: 230 },
  { x: 4660, y: 720, width: 790, height: 230 },
  { x: 5570, y: 720, width: 730, height: 230 },
  { x: 6440, y: 720, width: 1060, height: 230 },
  { x: 430, y: 565, width: 200, height: 26 },
  { x: 1220, y: 540, width: 220, height: 26 },
  { x: 2040, y: 500, width: 210, height: 26 },
  { x: 3110, y: 535, width: 230, height: 26 },
  { x: 3510, y: 455, width: 190, height: 26 },
  { x: 4110, y: 540, width: 210, height: 26 },
  { x: 4820, y: 520, width: 230, height: 26 },
  { x: 5260, y: 450, width: 180, height: 26 },
  { x: 5750, y: 535, width: 220, height: 26 },
];

export const swayingBranchDefinitions = [
  {
    id: "swaying-branch-one",
    x: 920,
    y: 620,
    width: 170,
    height: 24,
    min: 850,
    max: 1040,
    speed: 48,
  },
  {
    id: "swaying-branch-two",
    x: 4560,
    y: 585,
    width: 180,
    height: 24,
    min: 4480,
    max: 4680,
    speed: 44,
  },
] as const;

export const bloomPlatformDefinitions = [
  { id: "bloom-one", x: 1820, dormantY: 740, readyY: 610, width: 150, height: 28 },
  { id: "bloom-two", x: 3860, dormantY: 740, readyY: 600, width: 160, height: 28 },
] as const;

export const wordLeafPositions = [
  [300, 630, "A"],
  [520, 505, "B"],
  [1110, 630, "C"],
  [1320, 480, "D"],
  [2080, 440, "E"],
  [2290, 630, "F"],
  [2500, 585, "G"],
  [2780, 585, "H"],
  [3050, 630, "I"],
  [3210, 475, "J"],
  [3580, 395, "K"],
  [4070, 630, "L"],
  [4760, 630, "M"],
  [4920, 460, "N"],
  [5320, 390, "O"],
  [5680, 630, "P"],
  [5860, 475, "Q"],
  [6880, 630, "READ"],
] as const;

export const mudPositions = [1440, 3340, 5110] as const;
export const thornPositions = [2210, 4250, 5950] as const;
export const forestPatrolRanges = [
  { x: 1150, min: 1050, max: 1680 },
  { x: 4870, min: 4700, max: 5350 },
] as const;
export const fallingAcornDefinitions = [
  { x: 3650, warningY: 390, landingY: 675 },
  { x: 5780, warningY: 390, landingY: 675 },
] as const;

export const WORDWOOD_CHECKPOINT_X = 3640;
export const WORD_GATE_X = 6280;
export const LIBRARY_EXIT_X = 7160;
