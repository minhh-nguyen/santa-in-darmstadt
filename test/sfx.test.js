import assert from "node:assert/strict";
import { test } from "node:test";
import { updateRun, VEHICLES } from "../js/game.js";
import { createSoundTracker, SOUNDS } from "../js/sfx.js";
import { newRun, obstacle, STEP_SECONDS } from "./helpers.js";

function soundsAfterOneStep(hazards, run = newRun()) {
  const soundsFor = createSoundTracker();
  run.hazards = hazards;
  soundsFor(run);
  updateRun(run, STEP_SECONDS, false);
  return soundsFor(run);
}

test("every obstacle and vehicle has its own sound", () => {
  const names = ["zapper", "rocket", "homeless", "equation", "owl", "penguin", "geese", "bear", ...Object.keys(VEHICLES)];
  for (const name of names) assert.ok(SOUNDS[name], name);
});

test("an obstacle is heard once, when it comes into view", () => {
  const run = newRun();
  const soundsFor = createSoundTracker();
  run.hazards = [{ kind: "owl", left: run.sceneWidth + 30 }];
  assert.deepEqual(soundsFor(run), []);
  run.hazards[0].left = run.sceneWidth - 1;
  assert.deepEqual(soundsFor(run), ["owl"]);
  run.elapsed += 2;
  assert.deepEqual(soundsFor(run), []);
});

test("a vehicle is heard by its own name, and a group only once", () => {
  const run = newRun();
  run.hazards = [obstacle.tram(), { kind: "geese", left: 100 }, { kind: "geese", left: 118 }];
  assert.deepEqual(createSoundTracker()(run), ["tram", "geese"]);
});

test("hits sound like what happened", () => {
  assert.ok(soundsAfterOneStep([obstacle.rocket()]).includes("explosion"));
  assert.ok(soundsAfterOneStep([obstacle.tram()]).includes("crash"));
  assert.ok(soundsAfterOneStep([obstacle.equation(true)]).includes("correct"));
  assert.ok(soundsAfterOneStep([obstacle.equation(false)]).includes("wrong"));
  const mounted = newRun();
  mounted.isMounted = true;
  assert.ok(soundsAfterOneStep([obstacle.tram()], mounted).includes("shield"));
});
