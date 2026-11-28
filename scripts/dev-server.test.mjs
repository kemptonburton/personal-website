import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {acquireDevServerLock} from "./dev-server.mjs";

test("one checkout cannot run two dev servers, including on different ports", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "website-dev-lock-"));
  try {
    const first = await acquireDevServerLock(root);
    await assert.rejects(acquireDevServerLock(root), /already has a dev server.*different ports/);
    await first.setServer(process.pid);
    await assert.rejects(acquireDevServerLock(root), /already has a dev server/);
    await first.release();
    const next = await acquireDevServerLock(root);
    await next.release();
    assert.equal(await fs.stat(path.join(root, ".astro/dev-server.lock")).catch(() => null), null);
  } finally {await fs.rm(root, {recursive: true, force: true});}
});

test("stale server records recover, and cleanup preserves another lock owner", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "website-dev-stale-"));
  const file = path.join(root, ".astro/dev-server.lock");
  try {
    await fs.mkdir(path.dirname(file));
    await fs.writeFile(file, JSON.stringify({pid: 123, token: "stale"}));
    const lock = await acquireDevServerLock(root, {isAlive: () => false});
    const replacement = {pid: process.pid, token: "another owner"};
    await fs.writeFile(file, JSON.stringify(replacement));
    await lock.release();
    assert.deepEqual(JSON.parse(await fs.readFile(file)), replacement);
  } finally {await fs.rm(root, {recursive: true, force: true});}
});

test("an in-progress lock is not treated as a dead server", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "website-dev-starting-"));
  try {
    await fs.mkdir(path.join(root, ".astro"));
    await fs.writeFile(path.join(root, ".astro/dev-server.lock"), "");
    await assert.rejects(acquireDevServerLock(root), /dev server is starting/);
  } finally {await fs.rm(root, {recursive: true, force: true});}
});
