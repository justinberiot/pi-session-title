import assert from "node:assert/strict";
import { test } from "node:test";
import { type Exec, renameRexSession, rexSessionLabel } from "../src/rex-session.ts";

test("a title becomes lowercase words joined by hyphens", () => {
  assert.equal(rexSessionLabel("Capture Cordmic README screenshots"), "capture-cordmic-readme-screenshots");
  assert.equal(rexSessionLabel("Réparer l'éditeur"), "reparer-l-editeur");
});

test("a label keeps at most four words, leaving filler words out first", () => {
  assert.equal(rexSessionLabel("Fix session title lost on Rex"), "fix-session-title-lost");
  assert.equal(rexSessionLabel("List open ports on macOS"), "list-open-ports-macos");
  assert.equal(rexSessionLabel("Upgrade `effect` to 4.0.3"), "upgrade-effect-4-0-3");
});

test("filler words stay when leaving them out would leave one word", () => {
  assert.equal(rexSessionLabel("Go to the store"), "go-store");
  assert.equal(rexSessionLabel("Log in"), "log-in");
  assert.equal(rexSessionLabel("Refactor"), "refactor");
});

test("a title without letters or digits has no label", () => {
  assert.equal(rexSessionLabel(" … — "), undefined);
});

test("the Rex session holding the block is renamed with the label", async () => {
  const calls: string[][] = [];
  const exec: Exec = async (command, args) => {
    calls.push([command, ...args]);
    return { code: 0 };
  };
  assert.equal(await renameRexSession(exec, "block:1", "Fix login redirect"), true);
  assert.deepEqual(calls, [["rex", "session", "rename", "block:1", "fix-login-redirect"]]);
});

test("a failing or missing rex is reported as false, never thrown", async () => {
  assert.equal(await renameRexSession(async () => ({ code: 1 }), "block:1", "Fix it"), false);
  assert.equal(
    await renameRexSession(async () => Promise.reject(new Error("spawn rex ENOENT")), "block:1", "Fix it"),
    false,
  );
});
