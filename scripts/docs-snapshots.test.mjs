import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import {planDocsDeletion, applyDocsDeletion, preserveSnapshotDependents} from "./docs-snapshots.mjs";

async function fixture(run) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "website-docs-delete-"));
  try {
    for (const version of ["latest", "2.0.0", "2.0.1", "2.0.2"]) await fs.mkdir(path.join(root, version));
    await fs.writeFile(path.join(root, "latest/Guide.md"), "Current editable content");
    await fs.writeFile(path.join(root, "2.0.0/Guide.md"), "Original saved content");
    await fs.writeFile(path.join(root, "2.0.1/_version.manifest.json"), JSON.stringify({from: "2.0.0", inherited: ["Guide.md"], copied: []}));
    await fs.writeFile(path.join(root, "2.0.2/_version.manifest.json"), JSON.stringify({from: "2.0.1", inherited: ["Guide.md"], copied: []}));
    await fs.writeFile(path.join(root, "_docset.manifest.json"), JSON.stringify({currentVersion: "2.0.2", versions: ["2.0.2", "2.0.1", "2.0.0"]}));
    await run(root);
  } finally { await fs.rm(root, {recursive: true, force: true}); }
}
test("delete multiple snapshots preserves transitive inherited pages and latest, without Git operations", async () => fixture(async root => {
  const before = await fs.readFile(path.join(root, "latest/Guide.md"));
  const plan = await planDocsDeletion({root, versions: ["2.0.0", "2.0.1"]});
  assert.deepEqual(plan.preservedVersions, ["2.0.2"]);
  await assert.rejects(() => fs.access(path.join(root, "2.0.2/Guide.md")), /ENOENT/);
  await applyDocsDeletion(plan);
  assert.equal(await fs.readFile(path.join(root, "2.0.2/Guide.md"), "utf8"), "Original saved content");
  assert.equal(JSON.parse(await fs.readFile(path.join(root, "2.0.2/_version.manifest.json"))).from, null);
  assert.deepEqual(JSON.parse(await fs.readFile(plan.indexPath)).versions, ["2.0.2"]);
  assert.deepEqual(await fs.readFile(path.join(root, "latest/Guide.md")), before);
  await assert.rejects(() => fs.access(path.join(root, "2.0.1")), /ENOENT/);
}));
test("review is read-only and changed content rejects deletion before writes", async () => fixture(async root => {
  const plan = await planDocsDeletion({root, versions: ["2.0.1"]});
  await fs.writeFile(path.join(root, "2.0.0/Guide.md"), "Changed since review");
  await assert.rejects(() => applyDocsDeletion(plan), /changed after deletion review/);
  await fs.access(path.join(root, "2.0.1"));
  await assert.rejects(() => fs.access(path.join(root, "2.0.2/Guide.md")), /ENOENT/);
}));
test("reserved versions, escapes, missing inherited pages and symlinks fail before deleting", async () => fixture(async root => {
  for (const version of ["latest", "../outside", "2.0.0/sub", "current"]) await assert.rejects(() => planDocsDeletion({root, versions: [version]}), /Not a saved/);
  await fs.unlink(path.join(root, "2.0.0/Guide.md"));
  await assert.rejects(() => planDocsDeletion({root, versions: ["2.0.0"]}), /Missing inherited/);
  await fs.writeFile(path.join(root, "2.0.0/Guide.md"), "Restored");
  await fs.symlink(path.join(root, "latest"), path.join(root, "2.0.0/link"), "junction");
  await assert.rejects(() => planDocsDeletion({root, versions: ["2.0.0"]}), /cannot contain links/);
  await fs.access(path.join(root, "2.0.0"));
}));
test("updating an old snapshot retains the original pages in its descendants", async () => fixture(async root => {
  await preserveSnapshotDependents(root, ["2.0.0"]);
  await fs.writeFile(path.join(root, "2.0.0/Guide.md"), "Refreshed from latest");
  for (const version of ["2.0.1", "2.0.2"]) assert.equal(await fs.readFile(path.join(root, version, "Guide.md"), "utf8"), "Original saved content");
}));
