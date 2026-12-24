import { MAX_SCENE_WIDTH, MIN_SCENE_WIDTH, SCENE_HEIGHT } from "./config.js";
import { createPainter } from "./draw.js";
import { drawGameOver, drawHint, drawHud, drawRun } from "./game-view.js";
import { createRun, updateRun } from "./game.js";
import { drawGreeting, drawSantaTeam, isSnowRushing } from "./intro.js";
import { createMusic } from "./music.js";
import { createScenery } from "./scenery.js";
import { createSoundPlayer, createSoundTracker } from "./sfx.js";
import { PALETTE } from "./sprites.js";

const BEST_KEY = "santa-jet-rush-best";
// Long enough to watch the crash before the game over text appears.
const CRASH_MS = 1300;
const RETRY_DELAY_MS = 1600;
const SKIP_DELAY_MS = 800;

const canvas = document.getElementById("scene");
const painter = createPainter(canvas);
const scenery = createScenery(painter);
const music = createMusic();
const playSound = createSoundPlayer(music);

// screen: "title" -> "intro" -> "playing" <-> "paused", "playing" -> "over"
let screen = "title";
let run = null;
let soundsFor = null;
let screenEnteredAt = performance.now();
let previousFrameAt = performance.now();
let isHolding = false;
let bestMeters = loadBest();

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0; // Storage can be blocked; the game still works without it.
  }
}

function saveBest() {
  try {
    localStorage.setItem(BEST_KEY, String(bestMeters));
  } catch {
    // Same as above: losing the best score is acceptable.
  }
}

function enter(nextScreen) {
  screen = nextScreen;
  screenEnteredAt = performance.now();
}

const turnedSideways = window.matchMedia("(orientation: portrait) and (pointer: coarse)");

function sceneWidthForWindow() {
  // Measure along the canvas, which style.css turns sideways on an upright phone.
  const [longSide, shortSide] = turnedSideways.matches
    ? [window.innerHeight, window.innerWidth]
    : [window.innerWidth, window.innerHeight];
  const width = Math.round(SCENE_HEIGHT * longSide / shortSide);
  return Math.max(MIN_SCENE_WIDTH, Math.min(MAX_SCENE_WIDTH, width));
}

function resize() {
  canvas.width = sceneWidthForWindow();
  canvas.height = SCENE_HEIGHT;
  if (run) run.sceneWidth = canvas.width;
  scenery.reset(false);
}

function startRun() {
  run = createRun(canvas.width);
  soundsFor = createSoundTracker();
  enter("playing");
}

function press() {
  const msOnScreen = performance.now() - screenEnteredAt;
  isHolding = true;
  music.start();
  if (screen === "title") {
    scenery.reset(true);
    enter("intro");
  } else if (screen === "intro" && msOnScreen > SKIP_DELAY_MS) {
    startRun();
  } else if (screen === "over" && msOnScreen > RETRY_DELAY_MS) {
    startRun();
  } else if (screen === "paused") {
    resume();
  }
}

function release() {
  isHolding = false;
}

function resume() {
  music.start();
  enter("playing");
}

function pause() {
  isHolding = false;
  music.pause();
  if (screen === "playing") enter("paused");
}

function render(frameTime) {
  const now = frameTime / 1000;
  // Clamp so a background tab does not skip the player through obstacles.
  const seconds = Math.min(0.05, Math.max(0, (frameTime - previousFrameAt) / 1000));
  previousFrameAt = frameTime;
  const elapsed = (frameTime - screenEnteredAt) / 1000;
  const isPlaying = screen === "playing";

  if (isPlaying) {
    updateRun(run, seconds, isHolding);
    soundsFor(run).forEach(playSound);
    if (run.isOver) {
      bestMeters = Math.max(bestMeters, run.meters);
      saveBest();
      enter("over");
    }
  }

  scenery.drawSky();
  scenery.drawLand(run ? run.distance : 0, now);

  if (screen === "title") {
    if (Math.floor(now * 2) % 2 === 0) painter.drawCenteredText("CLICK TO START", 70, 2, PALETTE.Y);
  } else if (screen === "intro") {
    // Snow belongs to the greeting only; during play it hides the obstacles.
    scenery.updateAndDrawSnow(seconds, now, isSnowRushing(elapsed) ? 2.5 : 1);
  }

  if (screen === "intro") {
    drawSantaTeam(painter, elapsed, now);
    drawGreeting(painter, elapsed);
  } else if (run) {
    drawRun(painter, run, isPlaying && isHolding, now, screen === "over" ? elapsed : 0);
    drawHud(painter, run, bestMeters);
    if (isPlaying && run.elapsed < 2.5) drawHint(painter);
    if (screen === "paused") painter.drawCenteredText("PAUSED", 70, 3, PALETTE.W);
    if (screen === "over" && elapsed * 1000 > CRASH_MS) drawGameOver(painter, run, elapsed * 1000 > RETRY_DELAY_MS);
  }
  requestAnimationFrame(render);
}

const FLY_KEYS = [" ", "ArrowUp", "Enter"];

window.addEventListener("pointerdown", press);
window.addEventListener("pointerup", () => {
  release();
  // Some phones only allow sound to start when the finger is lifted.
  if (screen !== "paused") music.start();
});
window.addEventListener("pointercancel", release);
window.addEventListener("contextmenu", (event) => event.preventDefault());
window.addEventListener("keydown", (event) => {
  if (event.key === "p" || event.key === "P" || event.key === "Escape") {
    if (screen === "paused") resume();
    else if (screen === "playing") pause();
  } else if (event.key === "m" || event.key === "M") {
    music.toggleMute();
  } else if (FLY_KEYS.includes(event.key)) {
    event.preventDefault();
    if (!event.repeat) press();
  }
});
window.addEventListener("keyup", (event) => {
  if (FLY_KEYS.includes(event.key)) release();
});
window.addEventListener("blur", pause);
// Phones do not always fire blur when the app is put in the background.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("resize", resize);

resize();
requestAnimationFrame(render);
