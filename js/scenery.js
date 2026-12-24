import { GROUND_ROW, SCENE_HEIGHT } from "./config.js";
import { drawLabel, LANDMARK_LABELS, LANDMARK_LOOP_WIDTH, LANDMARKS } from "./landmarks.js";
import { PALETTE } from "./sprites.js";

const randomBetween = (low, high) => low + Math.random() * (high - low);
const wrap = (value, size) => ((value % size) + size) % size;

export function createScenery(painter) {
  const { canvas, fillBlock } = painter;
  let snowflakes = [];

  function createSnowflake(top) {
    const isNear = Math.random() < 0.2;
    return {
      left: randomBetween(0, canvas.width),
      top,
      size: isNear ? 2 : 1,
      fallSpeed: isNear ? randomBetween(22, 34) : randomBetween(10, 20),
      swayPhase: randomBetween(0, Math.PI * 2)
    };
  }

  // startsAbove makes the snow visibly begin to fall instead of already filling the sky.
  function reset(startsAbove) {
    snowflakes = Array.from({ length: Math.round(canvas.width * SCENE_HEIGHT / 300) },
      () => createSnowflake(startsAbove
        ? randomBetween(-SCENE_HEIGHT * 0.4, 0)
        : randomBetween(0, SCENE_HEIGHT)));
  }

  function drawSky() {
    const bandColors = ["#0b1026", "#101738", "#172149", "#1f2c5a", "#2a3a6b"];
    const bandHeight = Math.ceil(SCENE_HEIGHT / bandColors.length);
    bandColors.forEach((color, bandIndex) => fillBlock(color, 0, bandIndex * bandHeight, canvas.width, bandHeight));
    // Moon built from horizontal strips to keep hard pixel edges.
    [6, 10, 12, 14, 14, 14, 14, 12, 10, 6].forEach((stripWidth, stripIndex) => {
      fillBlock("#fff1b8", canvas.width - 24 - stripWidth / 2, 22 + stripIndex, stripWidth, 1);
    });
  }

  function drawTree(centerColumn, height, now) {
    const baseRow = GROUND_ROW + 2;
    fillBlock(PALETTE.b, centerColumn - 1, baseRow - 4, 3, 4);
    const crownHeight = height - 4;
    for (let level = 0; level < crownHeight; level++) {
      // Widen downwards, stepping back every 7 rows to form tiers.
      const halfWidth = Math.floor(level / 3) + (level % 7);
      const row = baseRow - 4 - crownHeight + level;
      fillBlock(level % 7 === 6 ? "#1a5537" : "#24764a", centerColumn - halfWidth, row, halfWidth * 2 + 1, 1);
      if (level % 7 === 5) {
        const isLit = Math.floor(now * 3 + level) % 2 === 0;
        fillBlock(isLit ? PALETTE.Y : PALETTE.R, centerColumn - halfWidth + 2, row, 1, 1);
        fillBlock(isLit ? PALETTE.R : PALETTE.Y, centerColumn + halfWidth - 2, row, 1, 1);
      }
    }
    fillBlock(PALETTE.Y, centerColumn - 1, baseRow - 6 - crownHeight, 3, 2);
  }

  // Landmarks and trees share one long loop, so they pass by one after another.
  function drawTown(scrolled, now) {
    const loopWidth = Math.max(LANDMARK_LOOP_WIDTH, canvas.width + 120);
    const place = (column) => Math.round(wrap(column - scrolled * 0.35 + 100, loopWidth)) - 100;
    const floorRow = GROUND_ROW + 1;
    for (const label of LANDMARK_LABELS) {
      drawLabel(painter, label.text, place(label.centerColumn), GROUND_ROW - label.height);
    }
    for (const landmark of LANDMARKS) landmark.draw(painter, place(landmark.column), floorRow);
    for (const [column, height] of [
      [8, 26], [118, 32], [252, 30], [347, 28], [467, 34], [552, 24], [660, 30], [737, 36], [817, 28],
      [897, 34], [977, 26], [1058, 36]
    ]) {
      drawTree(place(column), height, now);
    }
  }

  function drawLand(scrolled, now) {
    // Far hills scroll slower than the foreground to give depth.
    for (let column = 0; column < canvas.width; column++) {
      const farTop = GROUND_ROW - 18 + Math.round(Math.sin((column + scrolled * 0.2) / 37) * 7);
      fillBlock("#39497f", column, farTop, 1, GROUND_ROW - farTop);
    }
    drawTown(scrolled, now);

    fillBlock("#e9eeff", 0, GROUND_ROW, canvas.width, 8);
    fillBlock("#b9c5ee", 0, GROUND_ROW + 8, canvas.width, SCENE_HEIGHT - GROUND_ROW - 8);
    for (let column = wrap(-scrolled, 24) - 24; column < canvas.width; column += 24) {
      fillBlock("#cdd6f6", column, GROUND_ROW + 4, 6, 2);
      fillBlock("#a3b1e0", column + 12, GROUND_ROW + 14, 8, 2);
    }
  }

  function updateAndDrawSnow(seconds, now, fallMultiplier) {
    for (const flake of snowflakes) {
      flake.top += flake.fallSpeed * seconds * fallMultiplier;
      if (flake.top > SCENE_HEIGHT) Object.assign(flake, createSnowflake(-2));
      fillBlock("#ffffff", flake.left + Math.sin(now + flake.swayPhase) * 3, flake.top, flake.size, flake.size);
    }
  }

  return { reset, drawSky, drawLand, updateAndDrawSnow };
}
