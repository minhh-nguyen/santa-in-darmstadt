import { CEILING_TOP, FLOOR_TOP, GROUND_ROW, PLAYER_COLUMN, PLAYER_HEIGHT, PLAYER_WIDTH } from "./config.js";
import { ANIMAL_FRAMES, GIFT, PALETTE, REINDEER_FRAMES, SANTA_SLEIGH, SLEIGH_BELL } from "./sprites.js";

function drawZapper(painter, zapper, now) {
  const downRows = zapper.endRow - zapper.startRow;
  const steps = Math.ceil(Math.hypot(zapper.width, downRows));
  for (let step = 0; step <= steps; step++) {
    const along = step / steps;
    const jitter = Math.round(Math.sin(step * 1.7 + now * 30));
    painter.fillBlock(step % 3 ? "#8fe8ff" : "#ffffff",
      zapper.left + zapper.width * along + (zapper.width ? 0 : jitter),
      zapper.startRow + downRows * along + (zapper.width ? jitter : 0), 2, 2);
  }
  // Candy-cane posts at both ends of the beam.
  for (const [column, row] of [[zapper.left, zapper.startRow], [zapper.left + zapper.width, zapper.endRow]]) {
    painter.fillBlock(PALETTE.W, column - 4, row - 4, 9, 9);
    for (let stripe = -4; stripe <= 4; stripe += 4) painter.fillBlock(PALETTE.R, column + stripe - 1, row - 4, 2, 9);
  }
}

// Blinking sign at the right edge, at the height where something is about to arrive.
function drawWarning(painter, row, now) {
  if (Math.floor(now * 8) % 2 !== 0) return;
  painter.fillBlock(PALETTE.R, painter.canvas.width - 13, row - 6, 11, 12);
  painter.drawText("!", painter.canvas.width - 10, Math.round(row) - 4, 1, PALETTE.Y);
}

// A rocket flying left, with its flame behind it.
function drawRocket(painter, rocket, now) {
  const { fillBlock } = painter;
  const nose = Math.round(rocket.left) - 8;
  const row = Math.round(rocket.row);
  [1, 3, 5].forEach((height, step) => fillBlock(PALETTE.R, nose + step * 2, row - (height - 1) / 2, 2, height));
  fillBlock(PALETTE.W, nose + 6, row - 3, 10, 7);
  fillBlock(PALETTE.C, nose + 6, row + 2, 10, 2);
  fillBlock("#1f5fae", nose + 8, row - 1, 3, 3);
  for (const finRow of [row - 6, row + 4]) fillBlock(PALETTE.R, nose + 13, finRow, 4, 3);
  const flameLength = 4 + Math.floor(now * 20) % 5;
  fillBlock(PALETTE.O, nose + 16, row - 2, flameLength, 5);
  fillBlock(PALETTE.Y, nose + 16, row - 1, flameLength - 2, 3);
}

// Body colour, stripe colour, sign text and sign colour of every vehicle.
const BUS_LINES = { busH: "H", busK: "K", busL: "L" };
const LIVERIES = {
  tram: { bodyColor: "#f4f6ff", stripeColor: "#1f5fae", sign: "", signColor: "" },
  sbahn: { bodyColor: "#c8102e", stripeColor: "#f4f6ff", sign: "S3", signColor: "#1d8a45" },
  re: { bodyColor: "#c8102e", stripeColor: "#474d60", sign: "RE", signColor: "#474d60" },
  rb: { bodyColor: "#d9dbe4", stripeColor: "#c8102e", sign: "RB", signColor: "#c8102e" }
};

// A bus looks unlike a train: short, big round wheels, doors and a line sign on the roof.
function drawBus(painter, bus) {
  const { fillBlock } = painter;
  const front = Math.round(bus.left - bus.halfWidth);
  const top = Math.round(bus.row - bus.halfHeight);
  const length = bus.halfWidth * 2;

  // Line sign sticking up from the roof.
  fillBlock(PALETTE.K, front + 4, top - 4, 9, 9);
  painter.drawText(BUS_LINES[bus.vehicle], front + 6, top - 3, 1, PALETTE.Y, 1, false);
  // Body with rounded corners.
  fillBlock("#e8a020", front + 2, top + 4, length - 4, 2);
  fillBlock("#e8a020", front, top + 6, length, 11);
  // Large windshield, then two passenger windows and two doors.
  fillBlock("#8fe8ff", front + 1, top + 7, 4, 6);
  for (const column of [13, 23]) fillBlock(PALETTE.Y, front + column, top + 7, 5, 5);
  for (const column of [7, 19]) {
    fillBlock("#2f3554", front + column, top + 7, 4, 10);
    fillBlock("#8fe8ff", front + column + 2, top + 8, 1, 7);
  }
  fillBlock(PALETTE.W, front, top + 14, length, 1);
  fillBlock(PALETTE.Y, front, top + 15, 2, 1);
  for (const column of [3, length - 10]) {
    fillBlock(PALETTE.K, front + column + 1, top + 14, 5, 6);
    fillBlock(PALETTE.K, front + column, top + 15, 7, 4);
    fillBlock(PALETTE.C, front + column + 2, top + 16, 3, 2);
  }
}

// Trams and trains driving left along the road.
function drawVehicle(painter, vehicle) {
  if (vehicle.vehicle in BUS_LINES) return drawBus(painter, vehicle);
  const { fillBlock } = painter;
  const front = Math.round(vehicle.left - vehicle.halfWidth);
  const top = Math.round(vehicle.row - vehicle.halfHeight);
  const length = vehicle.halfWidth * 2;
  const height = vehicle.halfHeight * 2;
  const { bodyColor, stripeColor, sign, signColor } = LIVERIES[vehicle.vehicle];

  fillBlock(bodyColor, front + 2, top, length - 2, height - 3);
  fillBlock(bodyColor, front, top + 3, 2, height - 6);
  fillBlock("#2f3554", front + 2, top + 2, 7, 8);
  for (let column = 12; column < length - 5; column += 8) fillBlock(PALETTE.Y, front + column, top + 2, 6, 6);
  fillBlock(stripeColor, front, top + height - 7, length, 2);
  fillBlock(PALETTE.Y, front, top + height - 4, 2, 1);
  for (const wheelColumn of [5, 13, length - 17, length - 9]) fillBlock(PALETTE.K, front + wheelColumn, top + height - 3, 5, 3);

  if (vehicle.vehicle === "tram") {
    fillBlock(PALETTE.m, front + 30, top - 4, 1, 4);
    fillBlock(PALETTE.m, front + 26, top - 5, 9, 1);
  }
  if (sign) {
    const signWidth = painter.textWidth(sign, 1) + 4;
    fillBlock(signColor, front + vehicle.halfWidth - signWidth / 2, top + 1, signWidth, 9);
    painter.drawText(sign, front + vehicle.halfWidth - Math.floor(signWidth / 2) + 2, top + 2, 1, PALETTE.W,
      sign.length, false);
  }
}

function drawEquation(painter, equation) {
  const { left, row, halfWidth, halfHeight, text } = equation;
  painter.fillBlock(PALETTE.Y, left - halfWidth, row - halfHeight, halfWidth * 2, halfHeight * 2);
  painter.fillBlock(PALETTE.D, left - halfWidth + 1, row - halfHeight + 1, halfWidth * 2 - 2, halfHeight * 2 - 2);
  painter.drawText(text, Math.round(left - painter.textWidth(text, 1) / 2), Math.round(row) - 3, 1, PALETTE.W);
}

function drawSpeechBubble(painter, lines, centerColumn, bottom) {
  const bubbleWidth = Math.max(...lines.map((line) => painter.textWidth(line, 1))) + 6;
  const bubbleHeight = lines.length * 9 + 3;
  const left = Math.round(centerColumn - bubbleWidth / 2);
  const top = Math.round(bottom - bubbleHeight - 3);
  painter.fillBlock(PALETTE.W, left, top, bubbleWidth, bubbleHeight);
  painter.fillBlock(PALETTE.W, Math.round(centerColumn) - 1, top + bubbleHeight, 3, 2);
  painter.fillBlock(PALETTE.W, Math.round(centerColumn) - 1, top + bubbleHeight + 2, 1, 1);
  lines.forEach((line, lineIndex) => {
    const textLeft = left + Math.round((bubbleWidth - painter.textWidth(line, 1)) / 2);
    painter.drawText(line, textLeft, top + 2 + lineIndex * 9, 1, PALETTE.K, line.length, false);
  });
}

function drawBottleBag(painter, person) {
  const { fillBlock } = painter;
  const left = Math.round(person.left) - 10;
  const top = Math.round(person.row) + 1 + Math.floor(person.age * 6) % 2;
  for (const column of [1, 4]) {
    fillBlock("#2f9e58", left + column, top - 3, 2, 4);
    fillBlock(PALETTE.W, left + column, top - 4, 2, 1);
  }
  fillBlock(PALETTE.C, left, top, 7, 7);
  fillBlock(PALETTE.c, left, top + 5, 7, 2);
}

function drawHazard(painter, hazard, now) {
  if (hazard.kind === "equation") return drawEquation(painter, hazard);
  if (hazard.kind === "zapper") return drawZapper(painter, hazard, now);
  if (hazard.warningSeconds > 0) return drawWarning(painter, hazard.row, now);
  if (hazard.kind === "rocket") return drawRocket(painter, hazard, now);
  if (hazard.kind === "vehicle") return drawVehicle(painter, hazard);
  const frames = ANIMAL_FRAMES[hazard.kind];
  const frame = frames[Math.floor(hazard.age * 6) % frames.length];
  painter.drawSprite(frame, hazard.left - frame[0].length / 2, hazard.row - frame.length / 2);
  if (hazard.kind === "homeless") drawBottleBag(painter, hazard);
  if (hazard.isAsking) {
    drawSpeechBubble(painter, ["HAST DU 2 EURO", "BITTE?"], hazard.left, hazard.row - hazard.halfHeight);
  }
}

function drawTeam(painter, top, gallopFrame) {
  // Reins first so that the sprites cover their ends.
  painter.fillBlock(PALETTE.Y, PLAYER_COLUMN + 22, top + 10, 14, 1);
  painter.drawSprite(SANTA_SLEIGH, PLAYER_COLUMN, top, true);
  painter.drawSprite(REINDEER_FRAMES[gallopFrame], PLAYER_COLUMN + 30, top + 3 - gallopFrame, true);
}

function drawPlayer(painter, run, isThrusting, now) {
  // Blink while the lost bell still protects the player.
  if (run.invulnerableSeconds > 0 && Math.floor(now * 12) % 2 === 0) return;
  const top = Math.round(run.playerTop);

  // Magic dust behind the runners while the team climbs.
  if (isThrusting && !run.isOver) {
    for (let speck = 0; speck < 5; speck++) {
      const drift = Math.floor(now * 30 + speck * 3) % 8;
      painter.fillBlock(speck % 2 ? PALETTE.Y : "#fff1b8", PLAYER_COLUMN - drift, top + 16 + (speck % 3) * 2, 1, 1);
    }
  }
  drawTeam(painter, top, Math.floor(now * 10) % 2);
  // A collected sleigh bell, good for one hit.
  if (run.isMounted) painter.drawSprite(SLEIGH_BELL, PLAYER_COLUMN + 27, top - 7);
}

// Hit by a vehicle: the sleigh is thrown up, tumbles and lands upside down.
function drawThrownPlayer(painter, run, seconds) {
  const height = Math.max(0, 260 * seconds - 260 * seconds * seconds);
  const isLanded = seconds > 0.3 && run.playerTop - height >= FLOOR_TOP - 1;
  const top = isLanded || seconds >= 1 ? FLOOR_TOP : Math.max(CEILING_TOP, run.playerTop - height);
  const quarterTurns = top === FLOOR_TOP && seconds > 0.3 ? 2 : Math.floor(seconds * 10) % 4;
  painter.drawTurned(PLAYER_COLUMN + PLAYER_WIDTH / 2, top + PLAYER_HEIGHT / 2, quarterTurns,
    () => drawTeam(painter, Math.round(top), 0));
}

// Fire, then smoke, flying out of one point.
function drawBlast(painter, blast, age) {
  if (age > 1) return;
  for (let spark = 0; spark < 36; spark++) {
    const angle = spark * 2.4;
    const distance = (14 + (spark * 7) % 26) * Math.sqrt(age);
    const size = Math.max(1, Math.round((1 - age) * (3 + spark % 3)));
    const color = age > 0.55 ? PALETTE.M : [PALETTE.Y, PALETTE.O, PALETTE.R][spark % 3];
    painter.fillBlock(color, blast.column + Math.cos(angle) * distance - size / 2,
      blast.row + Math.sin(angle) * distance - size / 2, size, size);
  }
  if (age < 0.25) {
    const core = Math.round(6 + age * 40);
    painter.fillBlock(PALETTE.Y, blast.column - core / 2, blast.row - core / 2, core, core);
    painter.fillBlock("#fff1b8", blast.column - core / 4, blast.row - core / 4, core / 2, core / 2);
  }
}

// `crashSeconds` counts up after the run has ended and drives the death animation.
export function drawRun(painter, run, isThrusting, now, crashSeconds = 0) {
  for (const pickup of run.pickups) {
    if (pickup.kind === "gift") painter.drawSprite(GIFT, pickup.left - 2, pickup.row - 3);
    else painter.drawSprite(SLEIGH_BELL, pickup.left - 4, pickup.row - 4 + Math.sin(now * 5) * 2);
  }
  for (const hazard of run.hazards) {
    // The vehicle that hit the sleigh keeps driving instead of freezing on top of it.
    const isDrivingOn = run.crashKind === "vehicle" && hazard.kind === "vehicle" && hazard.warningSeconds <= 0;
    const moved = isDrivingOn ? (run.speed + hazard.extraSpeed) * crashSeconds : 0;
    drawHazard(painter, moved ? { ...hazard, left: hazard.left - moved } : hazard, now);
  }

  if (run.crashKind === "vehicle") drawThrownPlayer(painter, run, crashSeconds);
  else if (run.crashKind !== "rocket") drawPlayer(painter, run, isThrusting, now);

  if (run.blast) {
    const age = run.elapsed - run.blast.startedAt + crashSeconds;
    drawBlast(painter, run.blast, age);
    // A second, bigger burst where the sleigh was.
    if (run.crashKind === "rocket") {
      drawBlast(painter, { column: PLAYER_COLUMN + PLAYER_WIDTH / 2, row: run.playerTop + PLAYER_HEIGHT / 2 },
        age * 0.8);
    }
  }
}

export function drawHud(painter, run, bestMeters) {
  const width = painter.canvas.width;
  painter.drawText(`${run.meters}M`, 4, 4, 1, PALETTE.W);
  painter.drawSprite(GIFT, 4, 14);
  painter.drawText(`${run.giftCount}`, 12, 14, 1, PALETTE.Y);
  if (run.extraLives > 0) painter.drawText(`+${run.extraLives} LIFE`, 4, 24, 1, PALETTE.W);
  const best = `BEST ${bestMeters}M`;
  painter.drawText(best, width - painter.textWidth(best, 1) - 4, 4, 1, PALETTE.C);
  if (run.announcement && run.elapsed < run.announcement.until) {
    painter.drawCenteredText(run.announcement.text, 24, 2, PALETTE.Y);
  }
}

export function drawGameOver(painter, run, canRetry) {
  painter.drawCenteredText("GAME OVER", 46, 3, "#ff5563");
  painter.drawCenteredText(`DISTANCE ${run.meters}M`, 76, 1, PALETTE.W);
  painter.drawCenteredText(`GIFTS ${run.giftCount}`, 88, 1, PALETTE.Y);
  if (canRetry) painter.drawCenteredText("CLICK TO RETRY", GROUND_ROW + 8, 1, PALETTE.D);
}

export function drawHint(painter) {
  painter.drawCenteredText("HOLD TO FLY", 60, 2, PALETTE.W);
}
