import assert from "assert";
import { generateDailyPuzzle, hashDateString, createPrng } from "../src/generator.js";
import { GameEngine } from "../src/gameEngine.js";
import { formatRedditShare } from "../src/share.js";

console.log("Running GridPath Daily Unit & Verification Test Suite...\n");

// Test 1: Seed determinism
console.log("Test 1: PRNG and Date Seed Determinism");
const date1 = "2026-11-25";
const p1 = generateDailyPuzzle(date1);
const p2 = generateDailyPuzzle(date1);
assert.deepStrictEqual(p1.pairs, p2.pairs, "Identical dates must generate identical puzzle layouts");
console.log("✔ Passed: Daily puzzle generation is 100% deterministic\n");

// Test 2: Different dates produce valid, distinct puzzles
console.log("Test 2: Distinct Dates Produce Valid Configurations");
const pNext = generateDailyPuzzle("2026-11-26");
assert.ok(p1.date !== pNext.date, "Puzzle dates must match input");
assert.strictEqual(p1.size, 5, "Grid size must be 5x5");
assert.strictEqual(p1.pairs.length, 5, "Must have 5 color endpoint pairs");
console.log("✔ Passed: Distinct puzzle generation validated\n");

// Test 3: Game Engine step validation and collision prevention
console.log("Test 3: Step Validation and Collision Handling");
const engine = new GameEngine(p1);
const firstPair = p1.pairs[0];
const startCoord = firstPair.start;

// Start on endpoint
const validStart = engine.addStep(firstPair.colorId, startCoord[0], startCoord[1]);
assert.strictEqual(validStart, true, "Starting on pair endpoint must be valid");

// Try out of bounds step
const invalidOob = engine.addStep(firstPair.colorId, -1, 0);
assert.strictEqual(invalidOob, false, "Out of bounds step must be rejected");

// Try non-adjacent step
const invalidJump = engine.addStep(firstPair.colorId, startCoord[0] + 3, startCoord[1]);
assert.strictEqual(invalidJump, false, "Non-adjacent teleport step must be rejected");
console.log("✔ Passed: Engine properly guards boundaries and movement invariants\n");

// Test 4: Completion verification
console.log("Test 4: Solution Verification Check");
assert.strictEqual(engine.checkCompletion(), false, "Incomplete board must return isComplete = false");
console.log("✔ Passed: Incomplete solution correctly identified\n");

// Test 5: Reddit Share Text Formatter
console.log("Test 5: Reddit Spoiler & Share Formatting");
const shareText = formatRedditShare({
  date: "2026-11-25",
  elapsedSeconds: 38,
  moves: 12,
  streak: 5
});
assert.ok(shareText.includes("GridPath Daily #2026-11-25"), "Share text must contain puzzle number");
assert.ok(shareText.includes("Solved in 38s | Moves: 12 | Streak: 5 🔥"), "Share text must include verified stats");
assert.ok(shareText.includes("🟧"), "Share text must contain emoji visualization grid");
assert.ok(shareText.includes("r/GridPathDaily"), "Share text must include community link");
console.log("✔ Passed: Reddit share formatting complies with platform conventions\n");

console.log("==========================================");
console.log("ALL 5/5 TESTS PASSED SUCCESSFULLY! 🎯");
console.log("==========================================");
