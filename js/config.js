export const SCENE_HEIGHT = 180;
export const MIN_SCENE_WIDTH = 240;
export const MAX_SCENE_WIDTH = 420;
export const GROUND_ROW = 157;

// The player is Santa's sleigh with a reindeer in front, so it is long and low.
export const PLAYER_COLUMN = 8;
export const PLAYER_WIDTH = 48;
export const PLAYER_HEIGHT = 18;
export const PLAYER_HIT_RADIUS = 6;
// Hit circles along the team, measured from its middle.
export const PLAYER_HIT_OFFSETS = [-15, 0, 15];
export const CEILING_TOP = 4;
export const FLOOR_TOP = GROUND_ROW - PLAYER_HEIGHT;

export const GRAVITY = 420;
export const THRUST = 440;
export const MAX_VERTICAL_SPEED = 170;

export const PIXELS_PER_METER = 8;
export const START_SPEED = 100;
export const MAX_SPEED = 280;
export const SPEED_PER_METER = 0.16;

export const START_SPAWN_GAP = 150;
export const MIN_SPAWN_GAP = 85;
export const GAP_SHRINK_PER_METER = 0.1;
export const DOUBLE_HAZARD_FROM_METERS = 450;
export const DOUBLE_HAZARD_CHANCE = 0.45;
export const ROCKETS_FROM_METERS = 40;
export const ROCKET_CHANCE = 0.18;
export const HOMELESS_FROM_METERS = 30;
export const HOMELESS_CHANCE = 0.14;
export const EQUATIONS_FROM_METERS = 60;
export const EQUATION_CHANCE = 0.22;
// Equations stop speeding up here so that they can still be read.
export const EQUATION_MAX_SPEED = 140;
export const GIFTS_PER_CORRECT_ANSWER = 5;

// Animals join the run as the distance grows.
export const ANIMAL_UNLOCKS = [
  { kind: "owl", meters: 120, label: "SNOW OWL" },
  { kind: "penguin", meters: 300, label: "PENGUIN" },
  { kind: "geese", meters: 500, label: "WILD GEESE" },
  { kind: "bear", meters: 800, label: "POLAR BEAR" }
];
