import assert from "node:assert/strict";
import { test } from "node:test";
import { GLYPHS } from "../js/font.js";
import { LANDMARK_LABELS } from "../js/landmarks.js";
import * as sprites from "../js/sprites.js";

test("every glyph is 5 pixels wide and 7 high", () => {
  for (const [character, glyph] of Object.entries(GLYPHS)) {
    assert.match(glyph, /^([.#]{5} ){6}[.#]{5}$/, character);
  }
});

test("every sprite only uses colours from the palette", () => {
  const { PALETTE, ...pictures } = sprites;
  const rows = Object.values(pictures).flatMap((picture) =>
    (Array.isArray(picture) ? picture : Object.values(picture)).flat(3));
  for (const key of new Set(rows.join("").replaceAll(".", ""))) {
    assert.ok(PALETTE[key], `no colour for "${key}"`);
  }
});

test("every landmark label can be written with the bitmap font", () => {
  for (const { text } of LANDMARK_LABELS) {
    for (const character of text.replaceAll(" ", "")) assert.ok(GLYPHS[character], `${text}: "${character}"`);
  }
});
