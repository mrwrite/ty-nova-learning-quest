import type { RectDefinition } from "./sunnyTrail";

export const NUMBER_CAVERNS_WIDTH = 7200;
export const NUMBER_CAVERNS_HEIGHT = 950;
export const TOTAL_CRYSTALS = 18;

export const cavernPlatforms: RectDefinition[] = [
  { x: 0, y: 720, width: 820, height: 230 },
  { x: 980, y: 720, width: 780, height: 230 },
  { x: 1840, y: 720, width: 460, height: 230 },
  { x: 2300, y: 650, width: 520, height: 24 },
  { x: 2820, y: 720, width: 910, height: 230 },
  { x: 3810, y: 720, width: 430, height: 230 },
  { x: 4470, y: 720, width: 870, height: 230 },
  { x: 5420, y: 720, width: 900, height: 230 },
  { x: 6410, y: 720, width: 790, height: 230 },
  { x: 520, y: 570, width: 190, height: 24 },
  { x: 1160, y: 550, width: 200, height: 24 },
  { x: 1570, y: 470, width: 180, height: 24 },
  { x: 3040, y: 535, width: 200, height: 24 },
  { x: 3440, y: 455, width: 180, height: 24 },
  { x: 4680, y: 535, width: 210, height: 24 },
  { x: 5100, y: 455, width: 180, height: 24 },
  { x: 5650, y: 540, width: 210, height: 24 },
];

export const movingPlatformDefinitions = [
  {
    id: "moving-horizontal",
    x: 865,
    y: 625,
    width: 150,
    height: 24,
    axis: "x" as const,
    min: 825,
    max: 975,
    speed: 55,
  },
  {
    id: "moving-vertical",
    x: 4050,
    y: 570,
    width: 160,
    height: 24,
    axis: "y" as const,
    min: 465,
    max: 650,
    speed: 45,
  },
];

export const crystalPositions = [
  [340, 630],
  [610, 510],
  [1060, 630],
  [1260, 490],
  [1645, 410],
  [2040, 630],
  [2410, 585],
  [2660, 585],
  [2980, 630],
  [3140, 475],
  [3520, 395],
  [3970, 630],
  [4590, 630],
  [4780, 475],
  [5170, 395],
  [5560, 630],
  [5740, 480],
  [6760, 630],
] as const;

export const poolPositions = [1290, 3320, 4930] as const;
export const ventPositions = [2130, 3650, 5260] as const;
export const cavePatrolRanges = [
  { x: 1510, min: 1040, max: 1690 },
  { x: 4740, min: 4520, max: 5230 },
] as const;

export const CRUMBLE_X = 4355;
export const CAVERN_CHECKPOINT_X = 3560;
export const NUMBER_GATE_X = 6120;
export const CAVERN_EXIT_X = 6920;
