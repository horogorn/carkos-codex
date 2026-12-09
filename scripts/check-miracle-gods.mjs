// Checks every PANTHEON key has its own patron-miracle line and effect.
// Run: node scripts/check-miracle-gods.mjs

import assert from "node:assert/strict";
import { PANTHEON } from "../src/lore.js";
import { applyPatronMiracle } from "../src/combat.js";

const VESPERA_LINE = "Spectral ward grants +5 Shield and deals 3 DMG!";

const keys = Object.keys(PANTHEON);
assert.ok(keys.length > 0, "PANTHEON is empty");

const lines = new Map();

for (const key of keys) {
  const god = PANTHEON[key];
  const encounter = { hp: 20, bleedTurns: 0, stunned: false };
  const player = { hp: 8, maxHp: 14, shield: 1 };
  const text = applyPatronMiracle(god.effect, encounter, player);

  assert.equal(typeof text, "string", key);
  assert.ok(text.length > 0, `${key} (${god.effect}) has no miracle line`);
  if (key !== "vespera") {
    assert.ok(!text.includes("Spectral ward"), `${key} uses Vespera's line: ${text}`);
  }

  lines.set(key, { text, effect: god.effect, encounter, player });
}

const texts = keys.map((key) => lines.get(key).text);
assert.equal(new Set(texts).size, texts.length, "each god needs its own miracle line");

assert.equal(lines.get("vespera").text, VESPERA_LINE);
assert.equal(lines.get("vespera").player.shield, 6);
assert.equal(lines.get("vespera").encounter.hp, 17);

assert.equal(lines.get("arborkahn").effect, "shield");
assert.match(lines.get("arborkahn").text, /Shield \+5/);
assert.match(lines.get("arborkahn").text, /3 DMG/);
assert.equal(lines.get("arborkahn").player.shield, 6);
assert.equal(lines.get("arborkahn").encounter.hp, 17);

assert.equal(lines.get("veneratus").effect, "counter");
assert.equal(lines.get("veneratus").text, "Counter.");
assert.equal(lines.get("veneratus").player.shield, 1);
assert.equal(lines.get("veneratus").player.hp, 8);
assert.equal(lines.get("veneratus").encounter.hp, 20);
assert.equal(lines.get("veneratus").encounter.bleedTurns, 0);
assert.equal(lines.get("veneratus").encounter.stunned, false);

assert.equal(lines.get("vaelmora").encounter.hp, 16);
assert.equal(lines.get("vaelmora").encounter.bleedTurns, 2);
assert.equal(lines.get("aurelion").encounter.stunned, true);
assert.equal(lines.get("aurelion").encounter.hp, 17);
assert.equal(lines.get("ignissol").player.hp, 13);
assert.equal(lines.get("ignissol").encounter.hp, 18);

const untouched = { hp: 20, bleedTurns: 0, stunned: false };
const untouchedPlayer = { hp: 8, maxHp: 14, shield: 1 };
assert.equal(applyPatronMiracle("missing", untouched, untouchedPlayer), "");
assert.equal(untouched.hp, 20);
assert.equal(untouchedPlayer.shield, 1);

console.log(`miracle gods ok (${keys.length})`);
for (const key of keys) {
  const row = lines.get(key);
  console.log(`${key}\t${row.effect}\t${row.text}`);
}
