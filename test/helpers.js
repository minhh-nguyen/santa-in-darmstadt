import { createRun, VEHICLES } from "../js/game.js";

export const STEP_SECONDS = 1 / 60;

// Deterministic replacement for Math.random, so that a failing test can be repeated.
export function seededRandom(seed) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

export const newRun = (seed = 7) => createRun(320, seededRandom(seed));

// Places for obstacles that touch a sleigh standing on the road.
const onPlayer = { left: 40, row: 148, warningSeconds: 0 };
export const obstacle = {
  rocket: () => ({ kind: "rocket", ...onPlayer, radius: 6 }),
  tram: () => ({ kind: "vehicle", vehicle: "tram", ...VEHICLES.tram, ...onPlayer }),
  equation: (isCorrect) => ({
    kind: "equation", isCorrect, ...onPlayer, baseRow: 148, halfWidth: 20, halfHeight: 6, age: 0
  })
};
