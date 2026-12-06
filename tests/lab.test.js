import test from "node:test";
import assert from "node:assert/strict";
import { computeLineDiff } from "../src/js/diffEngine.js";
import { evaluateRegex } from "../src/js/regexEngine.js";

test("DiffEngine: identifies added, removed, and unchanged lines", () => {
  const left = "const a = 1;\nconst b = 2;\nreturn a + b;";
  const right = "const a = 1;\nconst b = 3;\nconst c = 4;\nreturn a + b;";
  const { hunks, stats } = computeLineDiff(left, right);

  assert.equal(stats.unchanged, 2);
  assert.equal(stats.removed, 1);
  assert.equal(stats.added, 2);
  assert.ok(hunks.some((h) => h.type === "remove" && h.text === "const b = 2;"));
  assert.ok(hunks.some((h) => h.type === "add" && h.text === "const c = 4;"));
});

test("RegexEngine: extracts matches and capture groups safely", () => {
  const res = evaluateRegex("(\\w+)@(\\w+\\.dev)", "g", "Mail: elif@pulseapi.dev and caner@pulseapi.dev");
  assert.equal(res.valid, true);
  assert.equal(res.matches.length, 2);
  assert.deepEqual(res.matches[0].groups, ["elif", "pulseapi.dev"]);
});

test("RegexEngine: reports syntax errors gracefully", () => {
  const res = evaluateRegex("([unclosed", "g", "test");
  assert.equal(res.valid, false);
  assert.ok(res.error);
});
