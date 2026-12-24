// Darmstadt landmarks for the background. Each one stands on `floorRow`, starting at `left`.
import { PALETTE } from "./sprites.js";

const BRICK = "#8c4438";
const BRICK_DARK = "#6d332c";
const COPPER = "#3f8f86";
const SANDSTONE = "#a8896f";
const SANDSTONE_DARK = "#7d6453";
const PLASTER = "#d9d3c4";
const GOLD = "#e0b23c";
const LABEL = "#c3ccf5";

function drawLabel(painter, text, centerColumn, top) {
  painter.drawText(text, Math.round(centerColumn - painter.textWidth(text, 1) / 2), top, 1, LABEL);
}

// Wedding Tower on the Mathildenhöhe: brick shaft with its five rounded "fingers".
function drawWeddingTower(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock(BRICK, left, floorRow - 46, 20, 46);
  fillBlock(BRICK_DARK, left + 14, floorRow - 46, 6, 46);
  [6, 10, 14, 10, 6].forEach((fingerHeight, fingerIndex) => {
    const column = left + fingerIndex * 4;
    fillBlock(BRICK, column, floorRow - 46 - fingerHeight + 2, 4, fingerHeight - 2);
    fillBlock(COPPER, column, floorRow - 46 - fingerHeight + 1, 4, 1);
    fillBlock(COPPER, column + 1, floorRow - 46 - fingerHeight, 2, 1);
    fillBlock(BRICK_DARK, column + 3, floorRow - 46 - fingerHeight + 2, 1, fingerHeight - 2);
  });
  // Clock face.
  fillBlock(PALETTE.W, left + 7, floorRow - 41, 6, 8);
  fillBlock(PALETTE.W, left + 6, floorRow - 40, 8, 6);
  fillBlock(PALETTE.K, left + 10, floorRow - 39, 1, 3);
  fillBlock(PALETTE.K, left + 10, floorRow - 37, 3, 1);
  // Window band that wraps around one corner.
  for (let column = 9; column < 19; column += 3) fillBlock(PALETTE.Y, left + column, floorRow - 28, 2, 4);
  fillBlock("#3b2018", left + 7, floorRow - 9, 6, 9);
}

function drawOnionDome(painter, centerColumn, baseRow, size) {
  const widths = [size, size + 2, size + 2, size, size - 2, size - 4, 1, 1];
  widths.forEach((width, level) => {
    if (width > 0) painter.fillBlock(GOLD, centerColumn - Math.floor(width / 2), baseRow - level, width, 1);
  });
  painter.fillBlock(PALETTE.Y, centerColumn, baseRow - widths.length - 2, 1, 3);
  painter.fillBlock(PALETTE.Y, centerColumn - 1, baseRow - widths.length - 1, 3, 1);
}

// Russian Chapel next to the tower.
function drawRussianChapel(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock(PLASTER, left, floorRow - 18, 30, 18);
  fillBlock(COPPER, left - 1, floorRow - 20, 32, 2);
  fillBlock(PLASTER, left + 11, floorRow - 28, 8, 8);
  drawOnionDome(painter, left + 15, floorRow - 29, 7);
  drawOnionDome(painter, left + 4, floorRow - 21, 5);
  drawOnionDome(painter, left + 25, floorRow - 21, 5);
  for (const column of [4, 23]) fillBlock("#2f4a7a", left + column, floorRow - 13, 3, 7);
  fillBlock("#3b2018", left + 12, floorRow - 11, 6, 11);
}

// TU Darmstadt, building S2|02 (Robert Piloty building), simplified.
function drawPilotyBuilding(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock(SANDSTONE, left, floorRow - 34, 86, 34);
  fillBlock(SANDSTONE_DARK, left - 2, floorRow - 37, 90, 3);
  fillBlock(PALETTE.W, left - 2, floorRow - 38, 90, 1);
  for (let storey = 0; storey < 3; storey++) {
    for (let column = 4; column < 82; column += 8) {
      const isLit = (column + storey * 5) % 3 !== 0;
      fillBlock(isLit ? PALETTE.Y : "#2f3554", left + column, floorRow - 21 + storey * 7, 4, 4);
    }
  }
  fillBlock("#3b2018", left + 38, floorRow - 9, 10, 9);
  // Building code on the facade.
  fillBlock("#1a1420", left + 27, floorRow - 33, 33, 10);
  drawLabel(painter, "S2|02", left + 43, floorRow - 32);
}

// "Langer Ludwig", the column on Luisenplatz.
function drawLudwigColumn(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock(SANDSTONE_DARK, left, floorRow - 8, 14, 8);
  fillBlock(SANDSTONE, left + 2, floorRow - 12, 10, 4);
  fillBlock(SANDSTONE, left + 5, floorRow - 50, 4, 38);
  fillBlock(SANDSTONE_DARK, left + 3, floorRow - 52, 8, 2);
  fillBlock("#4f6b5e", left + 6, floorRow - 60, 3, 8);
  fillBlock("#4f6b5e", left + 5, floorRow - 57, 5, 2);
}

// A small storefront with its name on a coloured sign. Simple lettering, not the real logos.
function shop({ name, signColor, textColor, wallColor }) {
  return (painter, left, floorRow) => {
    const { fillBlock } = painter;
    fillBlock(wallColor, left, floorRow - 28, SHOP_WIDTH, 28);
    fillBlock(PALETTE.W, left - 1, floorRow - 29, SHOP_WIDTH + 2, 1);
    fillBlock(signColor, left + 2, floorRow - 27, SHOP_WIDTH - 4, 11);
    painter.drawText(name, left + Math.round((SHOP_WIDTH - painter.textWidth(name, 1)) / 2),
      floorRow - 25, 1, textColor, name.length, false);
    // Lit shop windows on both sides of the door.
    for (const column of [3, SHOP_WIDTH - 17]) fillBlock(PALETTE.Y, left + column, floorRow - 12, 14, 9);
    fillBlock("#2f3554", left + SHOP_WIDTH / 2 - 5, floorRow - 13, 10, 13);
  };
}

// University and State Library (ULB), city centre: a pale stone block with tall narrow windows.
function drawUlbLibrary(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock("#cfc3a8", left, floorRow - 42, 64, 42);
  fillBlock(PALETTE.W, left - 1, floorRow - 43, 66, 1);
  for (let column = 3; column < 61; column += 5) {
    fillBlock(column % 3 === 0 ? "#2f3554" : PALETTE.Y, left + column, floorRow - 38, 2, 24);
  }
  fillBlock("#2f3554", left + 8, floorRow - 11, 48, 11);
  fillBlock(PALETTE.Y, left + 10, floorRow - 9, 44, 9);
  fillBlock("#3b2018", left + 28, floorRow - 9, 8, 9);
}

// The library in the Residenzschloss: a long palace front with a hipped roof, a central
// gable and an arched gateway. No tower, which made it read as a church.
function drawSchloss(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock("#c4705f", left, floorRow - 34, 90, 34);
  // Hipped roof with dormer windows.
  for (let level = 0; level < 9; level++) {
    fillBlock("#4a4152", left + level - 1, floorRow - 35 - level, 92 - level * 2, 1);
  }
  fillBlock(PALETTE.W, left + 8, floorRow - 44, 74, 1);
  for (const column of [10, 21, 66, 77]) {
    fillBlock(PLASTER, left + column, floorRow - 41, 4, 5);
    fillBlock("#2f3554", left + column + 1, floorRow - 40, 2, 3);
  }
  // Central bay, its triangular gable and the corner stones.
  fillBlock("#d07e6c", left + 32, floorRow - 34, 26, 34);
  for (let level = 0; level <= 13; level++) {
    fillBlock(PLASTER, left + 44 - level, floorRow - 48 + level, 2 + level * 2, 1);
  }
  fillBlock("#d07e6c", left + 42, floorRow - 41, 6, 5);
  fillBlock(PALETTE.W, left + 43, floorRow - 40, 4, 4);
  for (const column of [0, 31, 57, 88]) fillBlock(PLASTER, left + column, floorRow - 34, 2, 34);
  // Three rows of tall windows.
  for (const storeyRow of [31, 21, 10]) {
    for (const column of [5, 13, 21, 35, 43, 51, 65, 73, 81]) {
      if (storeyRow === 10 && column === 43) continue; // the gateway is here
      fillBlock(PLASTER, left + column - 1, floorRow - storeyRow - 1, 6, 8);
      fillBlock(PALETTE.Y, left + column, floorRow - storeyRow, 4, 6);
    }
  }
  fillBlock(PLASTER, left + 40, floorRow - 12, 10, 12);
  fillBlock(PLASTER, left + 42, floorRow - 13, 6, 1);
  fillBlock("#3b2018", left + 41, floorRow - 10, 8, 10);
  fillBlock("#3b2018", left + 42, floorRow - 11, 6, 1);
}

function drawMensa(painter, left, floorRow) {
  const { fillBlock } = painter;
  fillBlock("#8a8f9e", left, floorRow - 30, 60, 30);
  fillBlock(PALETTE.W, left - 1, floorRow - 31, 62, 1);
  drawLabel(painter, "MENSA", left + 30, floorRow - 27);
  fillBlock(PALETTE.Y, left + 4, floorRow - 16, 52, 16);
  for (let column = 14; column < 56; column += 10) fillBlock("#2f3554", left + column, floorRow - 16, 1, 16);
  // Students queuing for lunch.
  for (const [column, shirt] of [[9, PALETTE.R], [19, PALETTE.G], [29, "#2f4a7a"]]) {
    fillBlock(PALETTE.S, left + column, floorRow - 10, 3, 3);
    fillBlock(shirt, left + column - 1, floorRow - 7, 5, 7);
  }
}

// The döner shop: a normal shop front with a spit turning in the right window.
function drawDoenerShop(painter, left, floorRow) {
  shop({ name: "DOENER", signColor: "#1d6b41", textColor: PALETTE.W, wallColor: BRICK })(painter, left, floorRow);
  const { fillBlock } = painter;
  const spitColumn = left + SHOP_WIDTH - 10;
  fillBlock("#474d60", spitColumn, floorRow - 12, 1, 9);
  [3, 5, 7, 7, 5].forEach((width, level) => {
    fillBlock(level % 2 ? PALETTE.b : PALETTE.B, spitColumn - (width - 1) / 2, floorRow - 11 + level, width, 1);
  });
}

const SHOP_WIDTH = 46;
const SHOPS = [
  { column: 674, name: "REWE", signColor: "#c8102e", textColor: PALETTE.W, wallColor: PLASTER },
  { column: 754, name: "NETTO", signColor: "#ffd200", textColor: "#c8102e", wallColor: "#8a8f9e" },
  { column: 834, name: "ALDI", signColor: "#0a2a66", textColor: "#ff9a2e", wallColor: PLASTER },
  { column: 914, name: "KFC", signColor: PALETTE.W, textColor: "#c8102e", wallColor: "#a3202c" },
  { column: 994, name: "LIDL", signColor: "#0050aa", textColor: "#ffd200", wallColor: "#c9b98f" }
];

// `column` is the position inside one background loop of LANDMARK_LOOP_WIDTH pixels.
// Mathildenhöhe first, then everything around TU Darmstadt, then the city centre shops.
export const LANDMARK_LOOP_WIDTH = 1080;
export const LANDMARKS = [
  { column: 24, width: 20, draw: drawWeddingTower },
  { column: 62, width: 30, draw: drawRussianChapel },
  { column: 146, width: 90, draw: drawPilotyBuilding },
  { column: 268, width: 64, draw: drawUlbLibrary },
  { column: 362, width: 90, draw: drawSchloss },
  { column: 482, width: 60, draw: drawMensa },
  { column: 564, width: SHOP_WIDTH, draw: drawDoenerShop },
  { column: 634, width: 14, draw: drawLudwigColumn },
  ...SHOPS.map((store) => ({ column: store.column, width: SHOP_WIDTH, draw: shop(store) }))
];
export const LANDMARK_LABELS = [
  { text: "MATHILDENHOEHE", centerColumn: 58, height: 72 },
  { text: "TU DARMSTADT", centerColumn: 189, height: 49 },
  { text: "ULB", centerColumn: 300, height: 54 },
  { text: "SCHLOSS BIB", centerColumn: 407, height: 58 },
  { text: "LUISENPLATZ", centerColumn: 641, height: 72 }
];

export { drawLabel };
