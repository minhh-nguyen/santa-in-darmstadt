import { GLYPHS } from "./font.js";
import { PALETTE } from "./sprites.js";

export function createPainter(canvas) {
  const context = canvas.getContext("2d");

  function fillBlock(color, left, top, width, height) {
    context.fillStyle = color;
    context.fillRect(Math.round(left), Math.round(top), width, height);
  }

  function drawSprite(rows, left, top, isMirrored = false) {
    const originLeft = Math.round(left);
    const originTop = Math.round(top);
    rows.forEach((row, rowIndex) => {
      for (let columnIndex = 0; columnIndex < row.length; columnIndex++) {
        const colorKey = row[isMirrored ? row.length - 1 - columnIndex : columnIndex];
        if (colorKey !== ".") fillBlock(PALETTE[colorKey], originLeft + columnIndex, originTop + rowIndex, 1, 1);
      }
    });
  }

  // Quarter turns keep pixel art sharp; other angles would blur it.
  function drawTurned(centerColumn, centerRow, quarterTurns, drawContent) {
    const column = Math.round(centerColumn);
    const row = Math.round(centerRow);
    context.save();
    context.translate(column, row);
    context.rotate(quarterTurns * Math.PI / 2);
    context.translate(-column, -row);
    drawContent();
    context.restore();
  }

  const textWidth = (text, scale) => (text.length * 6 - 1) * scale;

  function drawText(text, left, top, scale, color, visibleLetters = text.length, hasShadow = true) {
    [...text].slice(0, Math.max(0, visibleLetters)).forEach((letter, letterIndex) => {
      const glyph = GLYPHS[letter];
      if (!glyph) return;
      const letterLeft = left + letterIndex * 6 * scale;
      // Shadow pass first, then the colored letter on top of it.
      const passes = hasShadow ? [[1, "#12081c"], [0, color]] : [[0, color]];
      for (const [offset, passColor] of passes) {
        glyph.split(" ").forEach((row, rowIndex) => {
          [...row].forEach((cell, columnIndex) => {
            if (cell === "#") {
              fillBlock(passColor, letterLeft + columnIndex * scale + offset,
                top + rowIndex * scale + offset, scale, scale);
            }
          });
        });
      }
    });
  }

  function drawCenteredText(text, top, scale, color, visibleLetters) {
    const left = Math.round((canvas.width - textWidth(text, scale)) / 2);
    drawText(text, left, top, scale, color, visibleLetters);
  }

  return { canvas, fillBlock, drawSprite, drawTurned, drawText, drawCenteredText, textWidth };
}
