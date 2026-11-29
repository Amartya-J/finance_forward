import assert from "node:assert/strict";
import test from "node:test";
import { learningJourney, learningMetrics, learningWeek, localLearningDay, readLearningActivity } from "../apps/mobile/src/features/learning/learningProgress.ts";

test("learning uses the learner's local calendar day", () => {
  assert.equal(localLearningDay(new Date(2026, 10, 28, 23, 59)), "2026-11-28");
  assert.equal(localLearningDay(new Date(2026, 10, 29, 0, 1)), "2026-11-29");
});

test("yesterday's streak stays available until today's practice", () => {
  const activity = { a: { day: "2026-11-26", xp: 10 }, b: { day: "2026-11-27", xp: 20 } };
  assert.deepEqual(learningMetrics(activity, new Date(2026, 10, 28, 12)), { streak: 2, todayXP: 0, totalXP: 30 });
  assert.equal(learningMetrics(activity, new Date(2026, 10, 29, 12)).streak, 0);
});

test("multiple lessons in a day count as one streak day across month boundaries", () => {
  const activity = { a: { day: "2026-10-31", xp: 10 }, b: { day: "2026-11-01", xp: 10 }, c: { day: "2026-11-01", xp: 20 } };
  assert.deepEqual(learningMetrics(activity, new Date(2026, 10, 1, 12)), { streak: 2, todayXP: 30, totalXP: 40 });
});

test("corrupt saved activity cannot crash the app or inflate XP", () => {
  assert.deepEqual(readLearningActivity("{broken"), {});
  assert.deepEqual(readLearningActivity("null"), {});
  assert.deepEqual(readLearningActivity("[]"), {});
  assert.deepEqual(readLearningActivity(JSON.stringify({ a: null, b: { day: "bad", xp: 5 }, c: { day: "2026-11-28", xp: -1 }, d: { day: "2026-11-28", xp: 10 } })), { d: { day: "2026-11-28", xp: 10 } });
});

test("only the earliest unfinished unit is the next suggested step", () => {
  const units = learningJourney([{ id: "a", lessons: [1, 2] }, { id: "b", lessons: [1] }], [{ course_id: "a", completed_lessons: [0, 0, 99, -1] }]);
  assert.equal(units[0].next, 1);
  assert.equal(units[0].completed, 1);
  assert.equal(units[0].current, true);
  assert.equal(units[1].current, false);
  const next = learningJourney([{ id: "a", lessons: [1] }, { id: "b", lessons: [1] }], [{ course_id: "a", completed_at: "2026-11-28" }]);
  assert.equal(next[0].complete, true);
  assert.equal(next[1].current, true);
});

test("all lesson checkpoints lead to the review before advancing a unit", () => {
  const [unit] = learningJourney([{ id: "a", lessons: [1, 2] }], [{ course_id: "a", completed_lessons: [1, 0] }]);
  assert.equal(unit.next, 2);
  assert.equal(unit.complete, false);
});

test("streak week includes Monday through Sunday across year boundaries", () => {
  const week = learningWeek({ a: { day: "2026-12-31", xp: 10 } }, new Date(2027, 0, 1, 12));
  assert.equal(week[0].day, "2026-12-28");
  assert.equal(week[6].day, "2027-01-03");
  assert.equal(week.filter(day => day.today).length, 1);
  assert.equal(week.find(day => day.day === "2026-12-31")?.complete, true);
});
