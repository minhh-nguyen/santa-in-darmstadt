// Run state and rules only: no canvas or DOM, so the logic can be tested in Node.
import {
  ANIMAL_UNLOCKS, CEILING_TOP, DOUBLE_HAZARD_CHANCE,
  DOUBLE_HAZARD_FROM_METERS, EQUATION_CHANCE, EQUATION_MAX_SPEED, EQUATIONS_FROM_METERS,
  GIFTS_PER_CORRECT_ANSWER,
  FLOOR_TOP, GAP_SHRINK_PER_METER,
  GRAVITY, GROUND_ROW, MAX_SPEED, MAX_VERTICAL_SPEED, MIN_SPAWN_GAP, PIXELS_PER_METER,
  PLAYER_COLUMN, PLAYER_HEIGHT, PLAYER_HIT_OFFSETS, PLAYER_HIT_RADIUS, PLAYER_WIDTH, ROCKET_CHANCE, ROCKETS_FROM_METERS,
  SPEED_PER_METER,
  HOMELESS_CHANCE, HOMELESS_FROM_METERS,
  START_SPAWN_GAP, START_SPEED, THRUST
} from "./config.js";

const ROCKET_WARNING_SECONDS = 1.3;
const ROCKET_AIM_SPEED = 90;
const VEHICLE_WARNING_SECONDS = 0.8;

// Darmstadt traffic on the road: the player has to fly over it.
export const VEHICLES = {
  busH: { halfWidth: 17, halfHeight: 10, extraSpeed: 30 },
  busK: { halfWidth: 17, halfHeight: 10, extraSpeed: 30 },
  busL: { halfWidth: 17, halfHeight: 10, extraSpeed: 30 },
  tram: { halfWidth: 30, halfHeight: 9, extraSpeed: 50 },
  sbahn: { halfWidth: 40, halfHeight: 10, extraSpeed: 70 },
  re: { halfWidth: 42, halfHeight: 10, extraSpeed: 90 },
  rb: { halfWidth: 36, halfHeight: 10, extraSpeed: 60 }
};
const INVULNERABLE_SECONDS = 1.5;
const BELL_EVERY_METERS = 350;

export const speedAt = (meters) => Math.min(MAX_SPEED, START_SPEED + meters * SPEED_PER_METER);
export const spawnGapAt = (meters) => Math.max(MIN_SPAWN_GAP, START_SPAWN_GAP - meters * GAP_SHRINK_PER_METER);

export function createRun(sceneWidth, random = Math.random) {
  return {
    sceneWidth,
    random,
    playerTop: FLOOR_TOP,
    verticalSpeed: 0,
    distance: 0,
    meters: 0,
    speed: START_SPEED,
    elapsed: 0,
    hasSeenRocket: false,
    hazards: [],
    pickups: [],
    distanceToNextSpawn: 60,
    nextBellMeters: 150,
    giftCount: 0,
    isMounted: false,
    extraLives: 0,
    invulnerableSeconds: 0,
    announcement: null,
    blast: null,
    crashKind: null,
    unlockedKinds: [],
    isOver: false
  };
}

const between = (run, low, high) => low + run.random() * (high - low);

function createZapper(run, left) {
  const length = between(run, 36, 62);
  const shape = Math.floor(run.random() * 3); // 0 vertical, 1 horizontal, 2 diagonal
  const acrossColumns = shape === 0 ? 0 : shape === 1 ? length : length * 0.7;
  const downRows = shape === 1 ? 0 : shape === 0 ? length : length * 0.7;
  const top = between(run, CEILING_TOP + 4, GROUND_ROW - downRows - 6);
  const isRising = shape === 2 && run.random() < 0.5;
  return {
    kind: "zapper",
    left,
    startRow: isRising ? top + downRows : top,
    endRow: isRising ? top : top + downRows,
    width: acrossColumns
  };
}

function createRocket(run) {
  return {
    kind: "rocket",
    left: run.sceneWidth + 8,
    row: run.playerTop + PLAYER_HEIGHT / 2,
    radius: 6,
    warningSeconds: ROCKET_WARNING_SECONDS
  };
}

function createVehicle(run) {
  const names = Object.keys(VEHICLES);
  const vehicle = names[Math.floor(run.random() * names.length)];
  const size = VEHICLES[vehicle];
  return {
    kind: "vehicle", vehicle, ...size,
    left: run.sceneWidth + size.halfWidth + 4,
    row: GROUND_ROW - size.halfHeight,
    warningSeconds: VEHICLE_WARNING_SECONDS
  };
}

// One to three homeless people running along the road; only the first one does the asking.
function createHomeless(run, left) {
  const count = 1 + Math.floor(run.random() * 3);
  return Array.from({ length: count }, (_, index) => ({
    kind: "homeless", left: left + index * 16, row: GROUND_ROW - 10, halfWidth: 5, halfHeight: 10,
    extraSpeed: 20, age: index * 0.13, isAsking: index === 0
  }));
}

function createAnimals(run, kind, left) {
  if (kind === "owl") {
    const baseRow = between(run, 45, 110);
    return [{ kind, left, row: baseRow, baseRow, radius: 6, extraSpeed: 20, age: between(run, 0, 6) }];
  }
  if (kind === "penguin") {
    const jumpHeight = between(run, 40, 95);
    return [{ kind, left, row: GROUND_ROW - 5, jumpHeight, radius: 6, extraSpeed: 10, age: 0 }];
  }
  if (kind === "geese") {
    // A V formation with a single direction of escape above or below it.
    const leadRow = between(run, 40, 115);
    return [[0, 0], [18, -16], [18, 16]].map(([columnOffset, rowOffset]) => ({
      kind, left: left + columnOffset, row: leadRow + rowOffset, radius: 4, extraSpeed: 60, age: columnOffset
    }));
  }
  return [{ kind: "bear", left, row: GROUND_ROW - 7, jumpHeight: between(run, 55, 85), radius: 9, extraSpeed: 0, age: 0 }];
}

// A believable wrong result: close to the real one and never negative.
function wrongAnswerFor(run, answer) {
  const offsets = [-10, -2, -1, 1, 2, 10].filter((offset) => answer + offset >= 0);
  return answer + offsets[Math.floor(run.random() * offsets.length)];
}

function createEquation(run, left) {
  const operator = ["+", "-", "×", "÷"][Math.floor(run.random() * 4)];
  const second = 2 + Math.floor(run.random() * 8);
  let first = 2 + Math.floor(run.random() * 8);
  if (operator === "-") first += second; // never a negative result
  if (operator === "÷") first *= second; // always divides evenly
  const results = { "+": first + second, "-": first - second, "×": first * second, "÷": first / second };
  const isCorrect = run.random() < 0.5;
  const shownAnswer = isCorrect ? results[operator] : wrongAnswerFor(run, results[operator]);
  const text = `${first}${operator}${second}=${shownAnswer}`;
  const baseRow = between(run, 30, GROUND_ROW - 18);
  return {
    kind: "equation", text, isCorrect, left, row: baseRow, baseRow,
    halfWidth: text.length * 3 + 2, halfHeight: 6, age: 0
  };
}

function createGifts(run, left) {
  const isWave = run.random() < 0.5;
  const top = between(run, 30, 100);
  return Array.from({ length: isWave ? 10 : 15 }, (_, index) => ({
    kind: "gift",
    left: left + (isWave ? index * 11 : (index % 5) * 10),
    row: top + (isWave ? Math.sin(index / 1.6) * 20 : Math.floor(index / 5) * 11)
  }));
}

function chooseHazards(run, left) {
  const choices = ["zapper", "zapper", "zapper", "vehicle", "vehicle", ...run.unlockedKinds];
  if (run.meters >= ROCKETS_FROM_METERS && run.random() < ROCKET_CHANCE) return [createRocket(run)];
  if (run.meters >= HOMELESS_FROM_METERS && run.random() < HOMELESS_CHANCE) return createHomeless(run, left);
  const kind = choices[Math.floor(run.random() * choices.length)];
  if (kind === "zapper") return [createZapper(run, left)];
  if (kind === "vehicle") return [createVehicle(run)];
  return createAnimals(run, kind, left);
}

function spawn(run) {
  const left = run.sceneWidth + 16;
  let gap = spawnGapAt(run.meters);
  // The first rocket is guaranteed, so that every run meets one early.
  if (!run.hasSeenRocket && run.meters >= ROCKETS_FROM_METERS) {
    run.hasSeenRocket = true;
    run.hazards.push(createRocket(run));
  } else if (run.meters > 40 && run.random() < 0.3) {
    run.pickups.push(...createGifts(run, left));
    gap += 60;
  } else if (run.meters >= EQUATIONS_FROM_METERS && run.random() < EQUATION_CHANCE) {
    run.hazards.push(createEquation(run, left));
    // Faster obstacles spawned later must not catch up with the slower equation.
    gap += run.sceneWidth * Math.max(0, run.speed / EQUATION_MAX_SPEED - 1);
  } else {
    run.hazards.push(...chooseHazards(run, left));
    if (run.meters >= DOUBLE_HAZARD_FROM_METERS && run.random() < DOUBLE_HAZARD_CHANCE) {
      run.hazards.push(createRocket(run));
      gap += 50;
    }
  }
  if (!run.isMounted && run.meters >= run.nextBellMeters) {
    run.pickups.push({ kind: "bell", left: left + gap / 2, row: between(run, 40, 110) });
    run.nextBellMeters = run.meters + BELL_EVERY_METERS;
  }
  run.distanceToNextSpawn = gap;
}

function moveHazard(run, hazard, seconds) {
  if (hazard.warningSeconds > 0) {
    hazard.warningSeconds -= seconds;
    // A rocket warning follows the player, then locks shortly before the launch.
    if (hazard.kind === "rocket" && hazard.warningSeconds > 0.45) {
      const offset = run.playerTop + PLAYER_HEIGHT / 2 - hazard.row;
      hazard.row += Math.sign(offset) * Math.min(Math.abs(offset), ROCKET_AIM_SPEED * seconds);
    }
    return;
  }
  if (hazard.kind === "rocket") {
    hazard.left -= (run.speed * 1.4 + 100) * seconds;
    return;
  }
  const scrollSpeed = hazard.kind === "equation" ? Math.min(run.speed, EQUATION_MAX_SPEED) : run.speed;
  hazard.left -= (scrollSpeed + (hazard.extraSpeed ?? 0)) * seconds;
  if (hazard.kind === "zapper" || hazard.kind === "vehicle") return;

  hazard.age += seconds;
  if (hazard.kind === "equation") hazard.row = hazard.baseRow + Math.sin(hazard.age * 2) * 8;
  if (hazard.kind === "owl") hazard.row = hazard.baseRow + Math.sin(hazard.age * 3) * 28;
  if (hazard.kind === "geese") hazard.row += Math.sin(hazard.age * 5) * 6 * seconds;
  if (hazard.kind === "penguin" || hazard.kind === "bear") {
    const restRow = GROUND_ROW - (hazard.kind === "bear" ? 7 : 5);
    const hopRate = hazard.kind === "bear" ? 1.8 : 2.6;
    hazard.row = restRow - Math.abs(Math.sin(hazard.age * hopRate)) * hazard.jumpHeight;
  }
}

function distanceToSegment(column, row, zapper) {
  const acrossColumns = zapper.width;
  const downRows = zapper.endRow - zapper.startRow;
  const lengthSquared = acrossColumns * acrossColumns + downRows * downRows;
  const projection = ((column - zapper.left) * acrossColumns + (row - zapper.startRow) * downRows) / lengthSquared;
  const along = Math.max(0, Math.min(1, projection));
  return Math.hypot(column - zapper.left - acrossColumns * along, row - zapper.startRow - downRows * along);
}

export function isHitting(hazard, playerColumn, playerRow) {
  if (hazard.kind === "zapper") {
    return distanceToSegment(playerColumn, playerRow, hazard) < PLAYER_HIT_RADIUS + 2;
  }
  if (hazard.warningSeconds > 0) return false;
  // Equations, vehicles and homeless people are boxes, animals and rockets are circles.
  if (hazard.halfWidth) {
    const outsideColumns = Math.max(0, Math.abs(playerColumn - hazard.left) - hazard.halfWidth);
    const outsideRows = Math.max(0, Math.abs(playerRow - hazard.row) - hazard.halfHeight);
    return Math.hypot(outsideColumns, outsideRows) < PLAYER_HIT_RADIUS;
  }
  return Math.hypot(playerColumn - hazard.left, playerRow - hazard.row) < PLAYER_HIT_RADIUS + hazard.radius;
}

function takeHit(run, hazard) {
  if (run.isOver) return;
  // A rocket explodes on contact, whether or not the sleigh survives it.
  if (hazard.kind === "rocket") {
    hazard.isTaken = true;
    run.blast = { column: hazard.left - 6, row: hazard.row, startedAt: run.elapsed };
  }
  if (run.invulnerableSeconds > 0) return;
  if (run.isMounted) {
    run.isMounted = false;
    run.invulnerableSeconds = INVULNERABLE_SECONDS;
    return;
  }
  if (run.extraLives > 0) {
    run.extraLives -= 1;
    run.invulnerableSeconds = INVULNERABLE_SECONDS;
    return;
  }
  run.isOver = true;
  run.crashKind = hazard.kind;
}

export function updateRun(run, seconds, isThrusting) {
  if (run.isOver) return;
  run.elapsed += seconds;
  run.speed = speedAt(run.meters);
  run.distance += run.speed * seconds;
  run.meters = Math.floor(run.distance / PIXELS_PER_METER);
  run.invulnerableSeconds = Math.max(0, run.invulnerableSeconds - seconds);

  const acceleration = isThrusting ? -THRUST : GRAVITY;
  run.verticalSpeed = Math.max(-MAX_VERTICAL_SPEED,
    Math.min(MAX_VERTICAL_SPEED, run.verticalSpeed + acceleration * seconds));
  run.playerTop += run.verticalSpeed * seconds;
  if (run.playerTop >= FLOOR_TOP || run.playerTop <= CEILING_TOP) {
    run.playerTop = Math.max(CEILING_TOP, Math.min(FLOOR_TOP, run.playerTop));
    run.verticalSpeed = 0;
  }

  for (const unlock of ANIMAL_UNLOCKS) {
    if (run.meters >= unlock.meters && !run.unlockedKinds.includes(unlock.kind)) {
      run.unlockedKinds.push(unlock.kind);
      run.announcement = { text: `NEW: ${unlock.label}!`, until: run.elapsed + 2.5 };
      // Show the newcomer right away.
      run.hazards.push(...createAnimals(run, unlock.kind, run.sceneWidth + 60));
      run.distanceToNextSpawn = spawnGapAt(run.meters) + 60;
    }
  }

  run.distanceToNextSpawn -= run.speed * seconds;
  if (run.distanceToNextSpawn <= 0) spawn(run);

  const playerColumns = PLAYER_HIT_OFFSETS.map((offset) => PLAYER_COLUMN + PLAYER_WIDTH / 2 + offset);
  const playerRow = run.playerTop + PLAYER_HEIGHT / 2;
  for (const hazard of run.hazards) {
    moveHazard(run, hazard, seconds);
    if (!playerColumns.some((column) => isHitting(hazard, column, playerRow))) continue;
    if (hazard.kind !== "equation") {
      takeHit(run, hazard);
      continue;
    }
    // An equation is used up on contact: a right one pays gifts and a life, a wrong one hurts.
    hazard.isTaken = true;
    if (hazard.isCorrect) {
      run.giftCount += GIFTS_PER_CORRECT_ANSWER;
      run.extraLives += 1;
      run.announcement = { text: "CORRECT! +1 LIFE", until: run.elapsed + 1.2 };
    } else {
      takeHit(run, hazard);
    }
  }
  for (const pickup of run.pickups) {
    pickup.left -= run.speed * seconds;
    const isTouched = playerColumns.some((column) => Math.abs(pickup.left - column) < 9);
    if (isTouched && Math.abs(pickup.row - playerRow) < 11) {
      pickup.isTaken = true;
      if (pickup.kind === "gift") run.giftCount += 1;
      else run.isMounted = true;
    }
  }
  run.hazards = run.hazards.filter((hazard) => !hazard.isTaken && hazard.left + (hazard.width ?? hazard.halfWidth ?? 0) > -20);
  run.pickups = run.pickups.filter((pickup) => !pickup.isTaken && pickup.left > -10);
}
