import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSong, pickNextSong, SONGS } from "../js/music.js";

test("every note of every song can be read", () => {
  for (const { name, notes, beatsPerMinute } of SONGS) {
    assert.ok(beatsPerMinute > 0, name);
    for (const { frequency, beats } of parseSong(notes)) {
      assert.ok(frequency > 200 && frequency < 1200 && beats > 0, name);
    }
  }
});

test("A4 is 440 Hz", () => {
  assert.equal(parseSong("A4:1")[0].frequency, 440);
  assert.throws(() => parseSong("H4:1"));
});

test("the next song is random but never the same one twice in a row", () => {
  for (let previous = 0; previous < SONGS.length; previous++) {
    for (const value of [0, 0.5, 0.99]) {
      const next = pickNextSong(previous, () => value);
      assert.notEqual(next, previous);
      assert.ok(SONGS[next]);
    }
  }
});
