import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import test from "node:test";
import {menuChoices, normalizeOperation, docsVersionArgs, publishWebsite} from "./site-menu.mjs";

const originalRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
async function fixture() {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "website-menu-"));
  const root = path.join(parent, "site");
  const live = path.join(parent, "source");
  const local = path.join(root, "resources/docs/alpha");
  for (const name of ["scripts/docs-version.mjs", "scripts/docs-delete.mjs", "scripts/docs-snapshots.mjs", "scripts/content-publish.mjs", "src/core/content/contentSource.mjs"]) {
    await fs.mkdir(path.dirname(path.join(root, name)), {recursive: true});
    await fs.copyFile(path.join(originalRoot, name), path.join(root, name));
  }
  await fs.symlink(path.join(originalRoot, "node_modules"), path.join(root, "node_modules"), "junction");
  for (const folder of [path.join(live, "docs"), path.join(live, "releases"), path.join(local, "versions/latest"), path.join(root, "resources/docs/beta/versions/latest"), path.join(root, "resources/releases")]) await fs.mkdir(folder, {recursive: true});
  await fs.writeFile(path.join(live, "docs/Guide.md"), "# Current external guide\n");
  await fs.writeFile(path.join(live, "releases/release.md"), "Current release note\n");
  await fs.writeFile(path.join(local, "versions/latest/Guide.md"), "# Stale staged guide\n");
  await fs.writeFile(path.join(root, "resources/docs/beta/versions/latest/Guide.md"), "# Local guide\n");
  for (const [directory, source] of [[local, path.join(live, "docs")], [path.join(root, "resources/releases"), path.join(live, "releases")]]) {
    await fs.writeFile(path.join(directory, ".website-source.json"), JSON.stringify({path: path.relative(directory, source)}));
  }
  await fs.writeFile(path.join(root, "resources/site.config.mjs"), 'export default {docs: ["alpha", "beta"].map(id => ({id, title: id, source: {type: "filesystem", root: ".", docsPath: `resources/docs/${id}/versions`}}))};');
  return {parent, root, live, local};
}
function cli(f, script, args) {
  return spawnSync(process.execPath, [script, ...args], {cwd: f.root, encoding: "utf8", windowsHide: true});
}
async function clean(f) {
  assert.ok(f.parent.startsWith(path.resolve(os.tmpdir()) + path.sep));
  await fs.rm(f.parent, {recursive: true, force: true});
}

test("three website workflows retain old version aliases and support multi-docset arguments", () => {
  assert.deepEqual(menuChoices.map(entry => entry.value), ["dev", "docs:version", "publish"]);
  assert.equal(normalizeOperation("docs:patch"), "docs:version");
  assert.equal(normalizeOperation("push"), "publish");
  assert.deepEqual(docsVersionArgs({docset: "alpha,beta", bump: "minor"}, {dryRun: true}), ["scripts/docs-version.mjs", "--docset", "alpha,beta", "--bump", "minor", "--dry-run"]);
});

test("version command reads current external content and local content for selected docsets", async () => {
  const f = await fixture();
  try {
    const result = cli(f, "scripts/docs-version.mjs", ["--docset", "alpha,beta", "--version", "1.0.0"]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(await fs.readFile(path.join(f.local, "versions/1.0.0/Guide.md"), "utf8"), "# Current external guide\n");
    assert.equal(await fs.readFile(path.join(f.root, "resources/docs/beta/versions/1.0.0/Guide.md"), "utf8"), "# Local guide\n");
    assert.match(result.stdout, new RegExp(f.live.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  } finally { await clean(f); }
});

test("refreshing an older version uses current source and preserves later snapshots", async () => {
  const f = await fixture();
  try {
    assert.equal(cli(f, "scripts/docs-version.mjs", ["--docset", "alpha", "--version", "2.0.0"]).status, 0);
    assert.equal(JSON.parse(await fs.readFile(path.join(f.local, "versions/2.0.0/_version.manifest.json"))).from, null);
    assert.equal(cli(f, "scripts/docs-version.mjs", ["--docset", "alpha", "--version", "2.0.1"]).status, 0);
    const before = await fs.readFile(path.join(f.local, "versions/latest/Guide.md"));
    await fs.writeFile(path.join(f.live, "docs/Guide.md"), "# Updated current guide\n");
    const result = cli(f, "scripts/docs-version.mjs", ["--docset", "alpha", "--version", "2.0.0"]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(await fs.readFile(path.join(f.local, "versions/2.0.0/Guide.md"), "utf8"), "# Updated current guide\n");
    assert.equal(await fs.readFile(path.join(f.local, "versions/2.0.1/Guide.md"), "utf8"), "# Current external guide\n");
    assert.equal(JSON.parse(await fs.readFile(path.join(f.local, "versions/2.0.0/_version.manifest.json"))).from, null);
    assert.deepEqual(await fs.readFile(path.join(f.local, "versions/latest/Guide.md")), before);
    await fs.writeFile(path.join(f.live, "docs/image.png"), "New asset only");
    assert.equal(cli(f, "scripts/docs-version.mjs", ["--docset", "alpha", "--version", "2.0.0"]).status, 0);
    assert.equal(await fs.readFile(path.join(f.local, "versions/2.0.0/image.png"), "utf8"), "New asset only");
  } finally { await clean(f); }
});

test("native delete command previews, rejects stale review, then deletes locally without changing latest or external source", async () => {
  const f = await fixture();
  try {
    const versionArgs = ["--docset", "alpha", "--version", "2.0.0"];
    assert.equal(cli(f, "scripts/docs-version.mjs", versionArgs).status, 0);
    const latest = await fs.readFile(path.join(f.local, "versions/latest/Guide.md"));
    const source = await fs.readFile(path.join(f.live, "docs/Guide.md"));
    const dry = cli(f, "scripts/docs-delete.mjs", [...versionArgs, "--dry-run", "--json"]);
    assert.equal(dry.status, 0, dry.stderr);
    const plan = JSON.parse(dry.stdout);
    await fs.access(path.join(f.local, "versions/2.0.0"));
    await fs.writeFile(path.join(f.local, "versions/2.0.0/Guide.md"), "Changed after review");
    const stale = cli(f, "scripts/docs-delete.mjs", [...versionArgs, "--yes", "--expected-fingerprint", plan.fingerprint]);
    assert.notEqual(stale.status, 0);
    await fs.access(path.join(f.local, "versions/2.0.0"));
    const removed = cli(f, "scripts/docs-delete.mjs", [...versionArgs, "--yes"]);
    assert.equal(removed.status, 0, removed.stderr);
    await assert.rejects(() => fs.access(path.join(f.local, "versions/2.0.0")), /ENOENT/);
    assert.deepEqual(await fs.readFile(path.join(f.local, "versions/latest/Guide.md")), latest);
    assert.deepEqual(await fs.readFile(path.join(f.live, "docs/Guide.md")), source);
  } finally { await clean(f); }
});

test("version and content previews never rewrite staged files or create versions", async () => {
  const f = await fixture();
  try {
    for (const [script, args] of [["scripts/docs-version.mjs", ["--docset", "alpha", "--version", "1.0.0", "--dry-run"]], ["scripts/content-publish.mjs", ["--strict", "--dry-run"]]]) {
      const result = cli(f, script, args);
      assert.equal(result.status, 0, result.stderr);
    }
    assert.equal(await fs.readFile(path.join(f.local, "versions/latest/Guide.md"), "utf8"), "# Stale staged guide\n");
    await assert.rejects(() => fs.access(path.join(f.local, "versions/1.0.0")), /ENOENT/);
  } finally { await clean(f); }
});

test("unavailable configured sources stop versioning and strict publication before changing destinations", async () => {
  const f = await fixture();
  try {
    await fs.rename(path.join(f.live, "docs"), path.join(f.live, "unavailable-docs"));
    assert.notEqual(cli(f, "scripts/docs-version.mjs", ["--docset", "beta,alpha", "--version", "1.0.0"]).status, 0);
    assert.notEqual(cli(f, "scripts/content-publish.mjs", ["--strict"]).status, 0);
    assert.equal(await fs.readFile(path.join(f.local, "versions/latest/Guide.md"), "utf8"), "# Stale staged guide\n");
    await assert.rejects(() => fs.access(path.join(f.root, "resources/docs/beta/versions/1.0.0")), /ENOENT/);
  } finally { await clean(f); }
});

test("unknown docsets and unsafe version paths fail before creating a snapshot", async () => {
  const f = await fixture();
  try {
    for (const args of [["--docset", "beta,missing", "--version", "1.0.0"], ["--docset", "alpha", "--version", "../escape"]]) assert.notEqual(cli(f, "scripts/docs-version.mjs", args).status, 0);
    await assert.rejects(() => fs.access(path.join(f.root, "resources/docs/beta/versions/1.0.0")), /ENOENT/);
  } finally { await clean(f); }
});

test("content preparation updates latest and notes while preserving source configuration", async () => {
  const f = await fixture();
  try {
    const result = cli(f, "scripts/content-publish.mjs", ["--strict"]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(await fs.readFile(path.join(f.local, "versions/latest/Guide.md"), "utf8"), "# Current external guide\n");
    assert.equal(await fs.readFile(path.join(f.root, "resources/releases/release.md"), "utf8"), "Current release note\n");
    await fs.access(path.join(f.root, "resources/releases/.website-source.json"));
  } finally { await clean(f); }
});

function publicationHarness({branch = "main", approve = false, failBuild = false} = {}) {
  const root = path.resolve(os.tmpdir(), "website-publication-simulated");
  const calls = [];
  const git = args => {
    calls.push(["git", ...args]);
    if (args.join(" ") === "rev-parse --show-toplevel") return root;
    if (args[0] === "branch") return branch;
    if (args[0] === "remote") return "https://github.invalid/test/website.git";
    if (args[0] === "status") return " M resources/guide.md";
    if (args.join(" ") === "rev-parse HEAD") return "reviewed-commit";
    if (args[0] === "diff") return "reviewed-diff";
    return "";
  };
  const run = async (_command, args) => {
    calls.push(["run", ...args]);
    if (failBuild && args.includes("build")) throw new Error("Build failed");
  };
  return {root, calls, git, run, text: async () => "site: reviewed update", confirm: async () => {calls.push(["confirmation"]); return approve;}};
}

test("publication preview performs no build, commit or push", async () => {
  const f = publicationHarness();
  assert.equal(await publishWebsite({...f, dryRun: true}), false);
  assert.equal(f.calls.filter(entry => entry[0] === "run").length, 1);
  assert.ok(f.calls.find(entry => entry[0] === "run").includes("--dry-run"));
  assert.ok(!f.calls.some(entry => ["add", "commit", "push", "build"].includes(entry[1])));
});

test("publication cancellation retains preparation and stops before committing or pushing", async () => {
  const f = publicationHarness();
  assert.equal(await publishWebsite(f), false);
  assert.ok(f.calls.some(entry => entry[0] === "run" && entry.includes("build")));
  assert.ok(!f.calls.some(entry => entry[0] === "git" && ["add", "commit", "push"].includes(entry[1])));
});

test("confirmed publication checks and builds before the simulated commit and push", async () => {
  const f = publicationHarness({approve: true});
  assert.equal(await publishWebsite(f), true);
  const index = value => f.calls.findIndex(entry => entry.includes(value));
  assert.ok(index("check") < index("build"));
  assert.ok(index("build") < index("confirmation"));
  assert.ok(index("confirmation") < index("commit"));
  assert.ok(index("commit") < index("push"));
});

test("wrong branches and failed builds stop the publication before commit or push", async () => {
  for (const options of [{branch: "dev"}, {failBuild: true}]) {
    const f = publicationHarness({...options, approve: true});
    await assert.rejects(() => publishWebsite(f));
    assert.ok(!f.calls.some(entry => entry[0] === "git" && ["add", "commit", "push"].includes(entry[1])));
  }
});

test("untracked file edits during final review stop publication", async () => {
  const f = await fixture();
  const simulation = publicationHarness({approve: true});
  try {
    await fs.writeFile(path.join(f.root, "draft.md"), "reviewed content");
    const git = args => args.join(" ") === "rev-parse --show-toplevel" ? f.root
      : args[0] === "ls-files" ? "draft.md\0" : simulation.git(args);
    const confirm = async () => {await fs.writeFile(path.join(f.root, "draft.md"), "changed while reviewing"); return true;};
    await assert.rejects(() => publishWebsite({...simulation, root: f.root, git, confirm}), /changed during review/);
    assert.ok(!simulation.calls.some(entry => entry[0] === "git" && ["add", "commit", "push"].includes(entry[1])));
  } finally { await clean(f); }
});

test("Markdown warnings stop --yes publication before checks, commits or pushes when declined", async () => {
  const f = await fixture(), simulation = publicationHarness({approve: true});
  try {
    await fs.writeFile(path.join(f.root, "resources/bad.md"), "==unsupported highlight==\n");
    const git = args => args.join(" ") === "rev-parse --show-toplevel" ? f.root : simulation.git(args);
    const result = await publishWebsite({...simulation, root: f.root, git, yes: true, markdownReview: async (report) => {
      assert.ok(report.findings.some((item) => item.code === "highlight")); return false;
    }});
    assert.equal(result, false);
    assert.ok(!simulation.calls.some((entry) => entry[0] === "git" && ["add", "commit", "push"].includes(entry[1])));
    assert.ok(!simulation.calls.some((entry) => entry[0] === "run" && entry.includes("build")));
  } finally { await clean(f); }
});
