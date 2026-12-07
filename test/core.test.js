"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { estimateTokens, estimateCost, chooseRoute } = require("../core.js");

test("token estimate is repeatable and responds to language and estimator", () => {
  const english = estimateTokens("Hello, how are you?", "en", "balanced");
  const hindi = estimateTokens("नमस्ते, आप कैसे हैं?", "hi", "balanced");
  assert.equal(english, 6);
  assert.ok(hindi > 0);
  assert.notEqual(estimateTokens("hello there", "en", "compact"), estimateTokens("hello there", "en", "conservative"));
  assert.equal(estimateTokens("   ", "te"), 0);
});

test("indic estimates count Unicode characters without splitting surrogate pairs", () => {
  assert.equal(estimateTokens("😊", "hi", "balanced"), 1);
});

test("cost estimates are proportional to token count and rate", () => {
  assert.equal(estimateCost(2000, 50), 0.1);
  assert.equal(estimateCost(0, 50), 0);
});

test("router picks lowest-cost eligible mode and reports no eligible route", () => {
  assert.equal(chooseRoute(95).id, "direct");
  assert.equal(chooseRoute(97).id, "hybrid");
  assert.equal(chooseRoute(99), null);
});

test("invalid inputs fail instead of producing misleading values", () => {
  assert.throws(() => estimateTokens(42, "en"), TypeError);
  assert.throws(() => estimateTokens("hello", "fr"), RangeError);
  assert.throws(() => estimateCost(-1, 50), RangeError);
  assert.throws(() => chooseRoute(101), RangeError);
});
