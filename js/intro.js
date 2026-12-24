import { GROUND_ROW } from "./config.js";
import { PALETTE, REINDEER_FRAMES, SANTA_SLEIGH } from "./sprites.js";

// Timeline in seconds after the first click: snow, then Santa, then the greeting.
const SANTA_START = 3;
const SANTA_FLIGHT = 5;
const TEXT_START = SANTA_START + SANTA_FLIGHT + 0.3;
const SECONDS_PER_LETTER = 0.12;

export const isSnowRushing = (elapsed) => elapsed < SANTA_START;

export function drawSantaTeam(painter, elapsed, now) {
  const progress = Math.min(1, (elapsed - SANTA_START) / SANTA_FLIGHT);
  if (progress < 0) return;

  const eased = 1 - Math.pow(1 - progress, 3);
  const teamWidth = 76;
  const restLeft = (painter.canvas.width - teamWidth) / 2;
  const restTop = GROUND_ROW - 46;
  const startLeft = painter.canvas.width + 10;
  const teamLeft = startLeft + (restLeft - startLeft) * eased;
  const teamTop = -30 + (restTop + 30) * eased + Math.sin(now * 3) * 2;
  const gallopFrame = Math.floor(now * 8) % 2;

  // Reins first so the sprites cover them.
  for (let column = 12; column < 52; column++) {
    painter.fillBlock(PALETTE.Y, teamLeft + column, teamTop + 9 + Math.round((column - 12) / 10), 1, 1);
  }
  [[0, 0], [21, 2]].forEach(([offsetLeft, offsetTop], reindeerIndex) => {
    const bounce = gallopFrame === reindeerIndex ? -1 : 0;
    painter.drawSprite(REINDEER_FRAMES[(gallopFrame + reindeerIndex) % 2],
      teamLeft + offsetLeft, teamTop + offsetTop + bounce);
  });
  painter.drawSprite(SANTA_SLEIGH, teamLeft + 50, teamTop);
}

export function drawGreeting(painter, elapsed) {
  if (elapsed < TEXT_START) return;
  const visibleLetters = Math.floor((elapsed - TEXT_START) / SECONDS_PER_LETTER) + 1;
  const scale = painter.canvas.width >= 280 ? 4 : 3;
  painter.drawCenteredText("MERRY", 24, scale, "#ff5563", visibleLetters);
  painter.drawCenteredText("CHRISTMAS", 24 + 10 * scale, scale, "#5fe08a", visibleLetters - "MERRY".length);

  const allShownAt = TEXT_START + "MERRYCHRISTMAS".length * SECONDS_PER_LETTER;
  if (elapsed > allShownAt && Math.floor(elapsed * 2) % 2 === 0) {
    painter.drawCenteredText("CLICK TO PLAY", GROUND_ROW + 8, 1, PALETTE.Y);
  }
}
