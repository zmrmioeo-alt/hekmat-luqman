import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(await readFile(resolve(here, "../../quran-data.json"), "utf8"));

test("Surah Luqman data has 34 sequential verses", () => {
  assert.equal(data.chapter, 31);
  assert.equal(data.verses.length, 34);
  assert.deepEqual(data.verses.map(v => v.numberInSurah), Array.from({ length: 34 }, (_, i) => i + 1));
});

test("Every verse has Arabic, translation and expected global numbering", () => {
  for (const [index, verse] of data.verses.entries()) {
    assert.ok(verse.arabic?.trim(), `Arabic text missing at verse ${index + 1}`);
    assert.ok(verse.translation?.trim(), `Translation missing at verse ${index + 1}`);
    assert.equal(verse.globalNumber, 411 + index);
  }
});
