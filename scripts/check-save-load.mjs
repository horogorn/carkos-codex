// Save/load and dice-flag checks. Run: node scripts/check-save-load.mjs

import assert from "node:assert/strict";

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    }
  }
};

const { updateAndDrawPhysicalDice } = await import("../src/combat.js");
const {
  clearSave,
  fallingDice,
  getComputedStats,
  grantXP,
  hasSavedGame,
  loadGame,
  saveGame,
  state
} = await import("../src/state.js");

const KEY = "carkos_codex_save_v9";

saveGame();
const fresh = window.localStorage.getItem(KEY);

function restore() {
  window.localStorage.setItem(KEY, fresh);
  assert.equal(loadGame(), true);
}

function put(data) {
  window.localStorage.setItem(KEY, JSON.stringify(data));
}

restore();
assert.equal(state.godKey, "veneratus");
assert.equal(state.hp, 14);
assert.equal(state.shield, 0);
assert.equal(state.dungeon, null);

const oldSave = JSON.parse(fresh);
delete oldSave.shield;
delete oldSave.dungeonFloors;
put(oldSave);
assert.equal(loadGame(), true);
assert.equal(state.shield, 0);
assert.deepEqual(state.dungeonFloors, {});
assert.equal(state.dungeon, null);
assert.equal(state.godKey, "veneratus");

restore();
state.godKey = "arborkahn";
state.hp = 9;
state.maxHp = 17;
state.shield = 4;
state.sp = 40;
state.timeIdx = 3;
state.day = 2;
state.camp.hearth = 2;
state.weaponTier = 1;
state.statBoosts.str = 2;
state.xp = 90;
state.nextXp = 100;
state.level = 1;
state.maxHp = 14;
state.hp = 9;
saveGame();
assert.equal(loadGame(), true);
assert.equal(state.godKey, "arborkahn");
assert.equal(state.hp, 9);
assert.equal(state.maxHp, 14);
assert.equal(state.shield, 4);
assert.equal(state.sp, 40);
assert.equal(state.timeIdx, 3);
assert.equal(state.day, 2);
assert.equal(state.camp.hearth, 2);
assert.equal(state.weaponTier, 1);
assert.equal(state.statBoosts.str, 2);
grantXP(20);
assert.equal(state.level, 2);
assert.equal(state.xp, 10);
assert.equal(state.nextXp, 200);
assert.equal(state.maxHp, 17);

restore();
const floor = {
  id: "ossuary",
  baseName: "The Sunken Ossuary",
  depth: 2,
  tier: 1,
  currentRoomId: 1,
  rooms: [
    {
      id: 0,
      gx: 2,
      gy: 2,
      type: "entrance",
      label: "Stairs",
      isSecret: false,
      connections: [1],
      visited: true,
      revealed: true,
      cleared: true
    },
    {
      id: 1,
      gx: 2,
      gy: 1,
      type: "combat",
      label: "Bone-Cluttered Nave",
      isSecret: false,
      connections: [0],
      visited: true,
      revealed: true,
      cleared: false
    }
  ]
};
state.dungeon = floor;
state.dungeonFloors = { "ossuary:2": floor };
saveGame();
assert.equal(loadGame(), true);
assert.equal(state.dungeon.currentRoomId, 1);
assert.equal(state.dungeon.rooms[1].label, "Bone-Cluttered Nave");
assert.deepEqual(state.dungeon.rooms[1].connections, [0]);
assert.equal(state.dungeonFloors["ossuary:2"], state.dungeon);
assert.equal(state.shield, 0);

const broken = JSON.parse(fresh);
broken.godKey = "not-a-god";
broken.hp = "nope";
broken.maxHp = 0;
broken.timeIdx = 9;
broken.nextXp = 0;
broken.level = 0;
broken.shield = "no";
broken.camp = {};
broken.statBoosts = { str: "x" };
broken.inventory = [null, { name: "Pitch Torch", qty: 1 }];
broken.curses = [null, "drift", 4];
broken.dungeon = {
  id: "ossuary",
  depth: 1,
  currentRoomId: 9,
  rooms: [
    {
      id: 0,
      type: "entrance",
      label: "Stairs",
      connections: [4, 0],
      visited: true,
      revealed: true,
      cleared: true
    }
  ]
};
broken.dungeonFloors = { bad: { id: "", depth: 1, rooms: [] } };
put(broken);
assert.equal(loadGame(), true);
assert.equal(state.godKey, "veneratus");
assert.equal(state.hp, 14);
assert.equal(state.maxHp, 14);
assert.equal(state.timeIdx, 1);
assert.equal(state.level, 1);
assert.equal(state.nextXp, 100);
assert.equal(state.shield, 0);
assert.equal(state.camp.hearth, 1);
assert.equal(state.camp.anvil, 1);
assert.equal(state.camp.totem, 1);
assert.equal(state.statBoosts.str, 0);
assert.equal(state.inventory.length, 1);
assert.equal(state.inventory[0].name, "Pitch Torch");
assert.equal(state.curses.size, 1);
assert.equal(state.curses.has("drift"), true);
assert.equal(state.dungeon.currentRoomId, 0);
assert.deepEqual(state.dungeon.rooms[0].connections, [0]);
assert.equal(state.dungeonFloors["ossuary:1"], state.dungeon);
const stats = getComputedStats();
for (const key of ["str", "int", "fth", "wil"]) {
  assert.equal(Number.isFinite(stats[key]), true, key);
}

restore();
state.level = 1;
state.xp = 0;
state.nextXp = 0;
state.maxHp = 14;
state.hp = 14;
grantXP(5);
assert.equal(state.level, 1);
assert.equal(state.xp, 5);
assert.equal(state.nextXp, 100);

put({});
assert.equal(hasSavedGame(), true);
assert.equal(loadGame(), true);
assert.equal(state.godKey, "veneratus");
assert.equal(state.clsKey, "penitent");
assert.equal(state.hp, 14);
assert.equal(state.inventory.length, 2);

window.localStorage.setItem(KEY, "{");
assert.equal(hasSavedGame(), false);
assert.equal(loadGame(), false);
window.localStorage.setItem(KEY, "null");
assert.equal(hasSavedGame(), false);
window.localStorage.setItem(KEY, "[]");
assert.equal(hasSavedGame(), false);
window.localStorage.setItem(KEY, "");
assert.equal(hasSavedGame(), false);
clearSave();
assert.equal(hasSavedGame(), false);
assert.equal(loadGame(), false);

state.diceRolling = true;
fallingDice.length = 0;
updateAndDrawPhysicalDice({ canvas: { width: 1, height: 1 } });
assert.equal(state.diceRolling, false);

console.log("save/load ok");
