export interface RectDefinition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const SUNNY_TRAIL_WIDTH = 6400;
export const SUNNY_TRAIL_HEIGHT = 900;
export const TOTAL_STARS = 18;

export const platforms: RectDefinition[] = [
  { x: 0, y: 700, width: 850, height: 200 },
  { x: 940, y: 700, width: 620, height: 200 },
  { x: 1640, y: 700, width: 770, height: 200 },
  { x: 2500, y: 700, width: 920, height: 200 },
  { x: 3510, y: 700, width: 790, height: 200 },
  { x: 4390, y: 700, width: 880, height: 200 },
  { x: 5360, y: 700, width: 1040, height: 200 },
  { x: 650, y: 555, width: 180, height: 24 },
  { x: 1140, y: 530, width: 180, height: 24 },
  { x: 1870, y: 550, width: 210, height: 24 },
  { x: 2850, y: 535, width: 210, height: 24 },
  { x: 3730, y: 545, width: 210, height: 24 },
  { x: 4630, y: 525, width: 220, height: 24 },
];

export const starPositions = [
  [360, 610],
  [700, 495],
  [1050, 610],
  [1225, 470],
  [1450, 610],
  [1780, 610],
  [1975, 490],
  [2290, 610],
  [2660, 610],
  [2955, 475],
  [3290, 610],
  [3660, 610],
  [3835, 485],
  [4180, 610],
  [4550, 610],
  [4735, 465],
  [5130, 610],
  [5900, 610],
] as const;

export const logPositions = [550, 1360, 2160, 3190, 4140] as const;
export const puddlePositions = [1080, 2740, 3920, 5070] as const;
export const patrolRanges = [
  { x: 1770, min: 1690, max: 2310 },
  { x: 3660, min: 3560, max: 4200 },
] as const;

export const CHECKPOINT_X = 3230;
export const GATE_X = 5150;
export const EXIT_X = 6140;
