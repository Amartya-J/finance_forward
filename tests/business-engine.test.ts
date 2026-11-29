import assert from "node:assert/strict";
import test from "node:test";
import {
  DAY_LENGTH,
  finishShift,
  initialBusiness,
  mixPitcher,
  openingCost,
  restoreBusiness,
  serveCustomer,
  startShift,
  tickShift,
  weatherAt,
} from "../apps/mobile/src/features/business/engine.ts";
import type { BusinessState } from "../apps/mobile/src/features/business/engine.ts";

const fresh = (overrides: Partial<BusinessState> = {}): BusinessState => ({
  ...initialBusiness,
  upgrades: { cooler: false, sign: false },
  history: [],
  ...overrides,
});
function play(b: BusinessState, serve = true) {
  let game = startShift(b);
  while (game.shift) {
    if (serve) {
      while (game.shift?.queue.length && game.shift.pitcher > 0)
        game = serveCustomer(game);
      game = mixPitcher(game);
    }
    game = tickShift(game);
  }
  return game;
}
test("opening charges once and refuses unaffordable plans", () => {
  const b = fresh();
  const opened = startShift(b);
  assert.equal(opened.cash, Math.round((60 - openingCost(b)) * 100) / 100);
  assert.deepEqual(startShift(opened), opened);
  const broke = fresh({ cash: 1 });
  assert.equal(startShift(broke), broke);
});
test("serving uses stock, pays exactly once, and respects pauses", () => {
  let b = startShift(fresh());
  for (let i = 0; i < 20 && !b.shift?.queue.length; i++) b = tickShift(b);
  assert.ok(b.shift?.queue.length);
  const before = b.cash;
  const served = serveCustomer(b);
  assert.equal(served.cash, before + b.price);
  assert.equal(served.shift!.sold, 1);
  assert.equal(served.shift!.pitcher, 5);
  const paused = { ...served, shift: { ...served.shift!, paused: true } };
  assert.equal(serveCustomer(paused), paused);
  assert.equal(tickShift(paused), paused);
});
test("pitchers refill from purchased ingredients and cooler shortens the wait", () => {
  for (const cooler of [false, true]) {
    let b = startShift(fresh({ cups: 8, upgrades: { cooler, sign: false } }));
    b = { ...b, shift: { ...b.shift!, sold: 6, pitcher: 0 } };
    b = mixPitcher(b);
    assert.equal(b.shift!.mixing, cooler ? 2 : 3);
    while (b.shift!.mixing) b = tickShift(b);
    assert.equal(b.shift!.pitcher, 2);
    assert.equal(b.shift!.sold, 6);
  }
});
test("neglected customers leave; a full day settles without double billing", () => {
  const b = fresh();
  const end = play(b, false);
  assert.equal(end.day, 2);
  assert.equal(end.cash, Math.round((60 - openingCost(b)) * 100) / 100);
  assert.equal(end.history.length, 1);
  assert.ok(end.lastResult!.lost! > 0);
  assert.equal(end.lastResult!.profit, -openingCost(b));
  assert.deepEqual(finishShift(end), end);
});
test("playing produces a balanced ledger and never sells unpurchased cups", () => {
  const b = fresh({ cups: 8, price: 2 });
  const end = play(b);
  const r = end.lastResult!;
  assert.ok(r.sold > 0 && r.sold <= 8);
  assert.equal(r.revenue, r.sold * b.price);
  assert.equal(end.cash, Math.round((b.cash + r.profit) * 100) / 100);
  assert.ok(end.cash >= 0);
});
test("weather changes at midday and high prices lose more buyers", () => {
  let cloudy = startShift(fresh({ day: 2 }));
  const before = weatherAt(cloudy);
  for (let i = 0; i < 30; i++) cloudy = tickShift(cloudy);
  assert.ok(weatherAt(cloudy).factor > before.factor);
  const low = play(fresh({ price: 1 }));
  const high = play(fresh({ price: 5 }));
  assert.ok(low.lastResult!.sold > high.lastResult!.sold);
  assert.ok(high.lastResult!.lost! > low.lastResult!.lost!);
});
test("saving mid-shift resumes the same simulation without charging again", () => {
  let b = startShift(fresh());
  for (let i = 0; i < 15; i++) b = tickShift(b);
  const restored = restoreBusiness(JSON.parse(JSON.stringify(b)));
  assert.equal(restored.cash, b.cash);
  assert.equal(restored.shift!.paused, true);
  const resumed = { ...restored, shift: { ...restored.shift!, paused: false } };
  assert.deepEqual(tickShift(resumed).shift, tickShift(b).shift);
  assert.equal(tickShift(resumed).cash, tickShift(b).cash);
});
test("older saves keep progress and malformed numbers cannot break the game", () => {
  const old = restoreBusiness({
    day: 4,
    cash: 127.5,
    recipe: "sweet",
    upgrades: { sign: true },
    history: [],
  });
  assert.equal(old.day, 4);
  assert.equal(old.cash, 127.5);
  assert.equal(old.upgrades.sign, true);
  const corrupt = restoreBusiness({
    cash: NaN,
    day: -10,
    reputation: 99,
    cups: Infinity,
    recipe: "missing",
  });
  assert.equal(corrupt.cash, 60);
  assert.equal(corrupt.day, 1);
  assert.equal(corrupt.reputation, 5);
  assert.equal(corrupt.recipe, "classic");
  assert.equal(corrupt.cups, 24);
  assert.equal(
    restoreBusiness({ lastResult: { profit: 5 } }).lastResult,
    undefined,
  );
});
test("clock ends at 60 ticks with no offline catch-up or duplicate report", () => {
  let b = startShift(fresh());
  for (let i = 0; i < DAY_LENGTH; i++) b = tickShift(b);
  assert.equal(b.shift, undefined);
  assert.equal(b.day, 2);
  for (let i = 0; i < DAY_LENGTH; i++) b = tickShift(b);
  assert.equal(b.history.length, 1);
});
