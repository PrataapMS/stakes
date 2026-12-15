// Entitlements: everything that exists is free on the web; a store build can swap the set.
import test from "node:test";
import assert from "node:assert/strict";
import { has, grant, FEATURES } from "../../src/entitlements.js";
import * as E from "../../src/daily/engine.js";
import { SHOP } from "../../src/daily/tune.js";

test("the web unlocks every Pro feature and nothing that needs a server", () => {
  for (const [f, tier] of Object.entries(FEATURES)) assert.equal(has(f), tier === "pro", f);
  assert.equal(has("made.up"), false);
});

test("rules ask has(): the third freeze slot and premium looks", () => {
  const D = E.D0();
  D.ledger.push({ d: "2026-03-01", n: 1000, r: "test" });
  const S = { freezes: 2, daily: D };
  const voidTheme = SHOP.find((i) => i.id === "t-void");
  const freeze = SHOP.find((i) => i.id === "freeze");
  assert.equal(E.freezeMax(), 3);
  assert.equal(E.cantBuy(S, freeze, "2026-03-01"), "");
  assert.equal(E.cantBuy(S, voidTheme, "2026-03-01"), "");
  const was = grant([]);
  try {
    assert.equal(E.freezeMax(), 2);
    assert.match(E.cantBuy(S, freeze, "2026-03-01"), /max \(2\)/);
    assert.equal(E.cantBuy(S, voidTheme, "2026-03-01"), "locked");
  } finally {
    grant(was);
  }
});
