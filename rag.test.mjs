import assert from "node:assert/strict";
import test from "node:test";
import { buildPrompt, retrieve } from "./rag.mjs";

test("ranks hours first for Cedar Loop closing time", () => {
  assert.equal(retrieve("When does Cedar Loop close?")[0]?.id, "hours");
});

test("finds the water passage with plural query terms", () => {
  assert.equal(retrieve("Where are the water refill stations?")[0]?.id, "water");
});

test("filters unrelated and empty queries", () => {
  assert.deepEqual(retrieve("Who invented the telescope?"), []);
  assert.deepEqual(retrieve(""), []);
  assert.deepEqual(retrieve("subway station"), []);
});

test("includes selected evidence and question in the prompt", () => {
  const question = "Where can I refill water?";
  const prompt = buildPrompt(question, retrieve(question, 1));
  assert.match(prompt, /Pine Junction shelter/);
  assert.ok(prompt.includes(question));
  assert.doesNotMatch(prompt, /Juniper Campground/);
});
