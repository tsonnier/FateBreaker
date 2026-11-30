import test from "node:test";
import assert from "node:assert/strict";

import {
    processWellness,
    getWellnessModifier,
    calculateTargetWellness
} from "../js/wellness.js";


// Helper functions
function createLife() {
    return structuredClone(game.life);
}

function assertClose(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) < tolerance,
        `Expected ${actual} to be close to ${expected}`
    );
}

// calculateTargetWellness tests
test("calculateTargetWellnes - zero sleep zero leisure", () => {
    const life = createLife();

    assertClose(calculateTargetWellness())
});


/* Test cases:

Zero Sleep and zero Leisure produce zero target Wellness.
Eight hours of Sleep and zero Leisure produce 75.
Sleep above eight hours provides no additional benefit.
Leisure produces diminishing returns.
processWellness() moves Wellness toward its target.
Wellness never exceeds 100 or drops below 0.
getWellnessModifier() returns 0.5, 1.0, and 1.5 at Wellness values of 0, 50, and 100.
*/