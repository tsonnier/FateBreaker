import test from "node:test";
import assert from "node:assert/strict";

import {
    addAction,
    removeAction,
    processActionQueue
} from "../js/actionQueue.js";

import { game } from "../js/gameState.js";

import { calculateJobSearchHours } from "../js/jobSearch.js";

// Helper functions

function createLife() {
    return structuredClone(game.life);
}

function queueFindJob(life, target) {
    life.actionQueue.push({
        actionType: "findJob",
        target
    });
}

// addAction tests

test("addAction action missing", () => {
	const life = createLife();

	assert.throws(() => addAction(life, null), 
	{ message: `Action missing` })		
});

test("addAction action type missing", () => {
	const life = createLife();

	assert.throws(() => addAction(life, {actionType: null, target: null}), 
	{ message: `Action must have an actionType` })		
});

test("addAction valid action", () => {
    const life = createLife();
    const action = { actionType: "findJob", target: "retail" };

    addAction(life, action);

    assert.equal(life.actionQueue.length, 1);
    assert.deepEqual(life.actionQueue[0], action);

    assert.equal(life.log.length, 1);
    assert.equal(life.log[0].type, "activity");
    assert.equal(
        life.log[0].description,
        "Started seeking a job as a Retail Associate"
    );
});

// removeAction tests

test("removeAction invalid index", () => {
    const life = createLife();

    assert.throws(
        () => removeAction(life, 0),
        { message: "Invalid action queue index" }
    );
});

test("removeAction valid index", () => {
    const life = createLife();
    const action = { actionType: "findJob", target: "retail" };

    life.actionQueue.push(action);

    const result = removeAction(life, 0);

    assert.deepEqual(result, action);
    assert.equal(life.actionQueue.length, 0);
});

test("removeAction abandoned", () => {
    const life = createLife();
    const action = { actionType: "findJob", target: "retail" };

    life.actionQueue.push(action);

    removeAction(life, 0, true);

    assert.equal(life.actionQueue.length, 0);
    assert.equal(life.log.length, 1);
    assert.equal(life.log[0].type, "activity");
    assert.equal(
        life.log[0].description,
        "Stopped looking for a job as a Retail Associate"
    );
});

test("removeAction default abandoned", () => {
    const life = createLife();
    const action = { actionType: "findJob", target: "retail" };

    life.actionQueue.push(action);

    removeAction(life, 0);

    assert.equal(life.actionQueue.length, 0);
    assert.equal(life.log.length, 0);
});

// processActionQueue Tests

test("processActionQueue invalid hours", () => {
    const life = createLife();

    assert.throws(
        () => processActionQueue(life, -1),
        { message: "Invalid availableHours: -1" }
    );

    assert.throws(
        () => processActionQueue(life, "8"),
        { message: "Invalid availableHours: 8" }
    );

    assert.throws(
        () => processActionQueue(life, NaN),
        { message: "Invalid availableHours: NaN" }
    );

    assert.throws(
        () => processActionQueue(life, Infinity),
        { message: "Invalid availableHours: Infinity" }
    );
});

test("processActionQueue empty queue", () => {
    const life = createLife();

    const remainingHours = processActionQueue(life, 8);

    assert.equal(remainingHours, 8);
    assert.equal(life.actionQueue.length, 0);
});

test("processActionQueue unknown action", () => {
    const life = createLife();

    life.actionQueue.push({
        actionType: "unknown",
        target: "something"
    });

    assert.throws(
        () => processActionQueue(life, 8),
        { message: "Unknown queued activity: unknown" }
    );
});

test("processActionQueue already employed", () => {
    const life = createLife();

    life.job.jobName = "retail";
    queueFindJob(life, "retail");

    const remainingHours = processActionQueue(life, 8);

    assert.equal(remainingHours, 8);
    assert.equal(life.actionQueue.length, 0);
    assert.equal(life.job.jobName, "retail");
});

test("processActionQueue ineligible job search", () => {
    const life = createLife();

    queueFindJob(life, "medResearchAssistant");

    const remainingHours = processActionQueue(life, 8);

    assert.equal(remainingHours, 8);
    assert.equal(life.actionQueue.length, 1);
    assert.equal(life.job.searchingFor, null);
    assert.equal(life.job.jobSearchProgress, 0);
    assert.equal(life.log.length, 0);
});

test("processActionQueue eligible incomplete search", () => {
    const life = createLife();
    const searchHours = calculateJobSearchHours("retail", life);

    queueFindJob(life, "retail");

    const availableHours = searchHours / 2;
    const remainingHours = processActionQueue(life, availableHours);

    assert.equal(remainingHours, 0);
    assert.equal(life.actionQueue.length, 1);
    assert.equal(life.job.searchingFor, "retail");
    assert.equal(life.job.jobSearchProgress, availableHours);
    assert.equal(life.job.jobName, null);
});

test("processActionQueue completed job search", () => {
    const life = createLife();
    const searchHours = calculateJobSearchHours("retail", life);

    queueFindJob(life, "retail");

    const availableHours = searchHours + 5;
    const remainingHours = processActionQueue(life, availableHours);

    assert.equal(remainingHours, 5);
    assert.equal(life.actionQueue.length, 0);
    assert.equal(life.job.jobName, "retail");
    assert.equal(life.job.searchingFor, null);
    assert.equal(life.job.jobSearchProgress, 0);

    assert.equal(life.log.length, 1);
    assert.equal(life.log[0].type, "activity");
    assert.equal(
        life.log[0].description,
        "Got a job as a Retail Associate"
    );
});

test("processActionQueue multiple actions", () => {
    const life = createLife();

    queueFindJob(life, "medResearchAssistant");
    queueFindJob(life, "retail");

    const remainingHours = processActionQueue(life, 8);

    assert.equal(remainingHours, 0);

    assert.equal(life.actionQueue.length, 2);
    assert.equal(
        life.actionQueue[0].target,
        "medResearchAssistant"
    );
    assert.equal(
        life.actionQueue[1].target,
        "retail"
    );

    assert.equal(life.job.searchingFor, "retail");
    assert.equal(life.job.jobSearchProgress, 8);
});