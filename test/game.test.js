import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ANIMAL_UNLOCKS, CEILING_TOP, FLOOR_TOP, GIFTS_PER_CORRECT_ANSWER, MAX_SPEED, MIN_SPAWN_GAP,
  ROCKETS_FROM_METERS, START_SPEED
} from "../js/config.js";
import { isHitting, spawnGapAt, speedAt, updateRun, VEHICLES } from "../js/game.js";
import { newRun, obstacle, STEP_SECONDS } from "./helpers.js";

// Plays without dying and records every obstacle that appears.
function spawnedObstacles(frameCount, run = newRun()) {
  const seen = new Set();
  for (let frame = 0; frame < frameCount; frame++) {
    updateRun(run, STEP_SECONDS, false);
    run.isOver = false;
    run.hazards.forEach((hazard) => seen.add(hazard));
  }
  return { run, obstacles: [...seen] };
}

test("speed rises and gaps shrink with distance, within their limits", () => {
  assert.equal(speedAt(0), START_SPEED);
  assert.ok(speedAt(500) > speedAt(100));
  assert.equal(speedAt(100000), MAX_SPEED);
  assert.ok(spawnGapAt(500) < spawnGapAt(0));
  assert.equal(spawnGapAt(100000), MIN_SPAWN_GAP);
});

test("thrust lifts the sleigh, gravity drops it, and it stays on screen", () => {
  const run = newRun();
  run.distanceToNextSpawn = Infinity;
  for (let frame = 0; frame < 30; frame++) updateRun(run, STEP_SECONDS, true);
  assert.ok(run.playerTop < FLOOR_TOP);
  for (let frame = 0; frame < 300; frame++) updateRun(run, STEP_SECONDS, true);
  assert.equal(run.playerTop, CEILING_TOP);
  for (let frame = 0; frame < 300; frame++) updateRun(run, STEP_SECONDS, false);
  assert.equal(run.playerTop, FLOOR_TOP);
});

test("a rocket explodes and ends the run", () => {
  const run = newRun();
  run.hazards = [obstacle.rocket()];
  updateRun(run, STEP_SECONDS, false);
  assert.equal(run.isOver, true);
  assert.equal(run.crashKind, "rocket");
  assert.ok(run.blast);
  assert.equal(run.hazards.length, 0);
});

test("a sleigh bell absorbs one hit, and the rocket still explodes", () => {
  const run = newRun();
  run.isMounted = true;
  run.hazards = [obstacle.rocket()];
  updateRun(run, STEP_SECONDS, false);
  assert.equal(run.isOver, false);
  assert.equal(run.isMounted, false);
  assert.ok(run.blast);
});

test("a vehicle ends the run without an explosion", () => {
  const run = newRun();
  run.hazards = [obstacle.tram()];
  updateRun(run, STEP_SECONDS, false);
  assert.equal(run.crashKind, "vehicle");
  assert.equal(run.blast, null);
});

test("nothing hurts while its warning is still shown", () => {
  assert.equal(isHitting({ ...obstacle.tram(), warningSeconds: 0.5 }, 40, 148), false);
});

test("a correct equation pays gifts and a wrong one ends the run", () => {
  const winner = newRun();
  winner.hazards = [obstacle.equation(true)];
  updateRun(winner, STEP_SECONDS, false);
  assert.equal(winner.giftCount, GIFTS_PER_CORRECT_ANSWER);
  assert.equal(winner.isOver, false);
  assert.equal(winner.extraLives, 1);

  const loser = newRun();
  loser.hazards = [obstacle.equation(false)];
  updateRun(loser, STEP_SECONDS, false);
  assert.equal(loser.giftCount, 0);
  assert.equal(loser.isOver, true);
});

test("every equation is marked as correct exactly when its answer is right", () => {
  const equations = spawnedObstacles(60 * 300).obstacles.filter((hazard) => hazard.kind === "equation");
  const calculate = { "+": (a, b) => a + b, "-": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
  assert.ok(equations.length > 20);
  for (const { text, isCorrect } of equations) {
    const [, first, operator, second, shown] = text.match(/^(\d+)([+\-×÷])(\d+)=(\d+)$/);
    assert.equal(calculate[operator](Number(first), Number(second)) === Number(shown), isCorrect, text);
  }
});

test("the first rocket comes early", () => {
  const run = newRun();
  run.hazards = [];
  while (run.meters < ROCKETS_FROM_METERS + 60 && !run.hasSeenRocket) {
    updateRun(run, STEP_SECONDS, false);
    run.isOver = false;
  }
  assert.equal(run.hasSeenRocket, true);
});

test("a long run unlocks every animal and meets every kind of obstacle and vehicle", () => {
  const { run, obstacles } = spawnedObstacles(60 * 600);
  assert.deepEqual(run.unlockedKinds, ANIMAL_UNLOCKS.map((unlock) => unlock.kind));
  const kinds = new Set(obstacles.map((hazard) => hazard.kind));
  for (const kind of ["zapper", "rocket", "vehicle", "homeless", "equation", "owl", "penguin", "geese", "bear"]) {
    assert.ok(kinds.has(kind), `missing ${kind}`);
  }
  const vehicles = new Set(obstacles.map((hazard) => hazard.vehicle).filter(Boolean));
  assert.deepEqual([...vehicles].sort(), Object.keys(VEHICLES).sort());
});

test("an extra life absorbs one hit, after the bell", () => {
  const run = newRun();
  run.isMounted = true;
  run.extraLives = 1;
  const hitByTram = () => {
    run.invulnerableSeconds = 0;
    run.hazards = [obstacle.tram()];
    updateRun(run, STEP_SECONDS, false);
  };
  hitByTram();
  assert.deepEqual([run.isMounted, run.extraLives, run.isOver], [false, 1, false]);
  hitByTram();
  assert.deepEqual([run.extraLives, run.isOver], [0, false]);
  hitByTram();
  assert.equal(run.isOver, true);
});
