import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {inspectMarkdown, inspectMarkdownFiles} from "../src/core/content/markdownPreflight.mjs";
import {reviewMarkdownWarnings} from "./site-menu.mjs";

test("renderer checks accept supported website embeds and warn for raw GitHub wiki syntax", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "site-markdown-"));
  t.after(() => fs.rm(root, {recursive: true, force: true}));
  await fs.writeFile(path.join(root, "shot.png"), "image");
  const filePath = path.join(root, "note.md");
  const markdown = "# Release\n\n![[shot.png]]\n\n> [!info] Read this\n> Supported callout\n\n`![[example.png]]`\n\n```md\n![[example.png]]\n```\n";
  assert.deepEqual(await inspectMarkdown({markdown, filePath}), []);
  const findings = await inspectMarkdown({markdown, filePath, renderer: "github"});
  assert.ok(findings.some((item) => item.code === "wiki" && item.line === 3));
  assert.ok(findings.some((item) => item.code === "callout"));
  assert.ok(!findings.some((item) => item.line > 6));
  assert.deepEqual(await inspectMarkdown({markdown: "> [!NOTE]\n> Supported GitHub alert\n", filePath, renderer: "github"}), []);
  assert.ok((await inspectMarkdown({markdown: "> [!NOTE]- Folded title\n> Body\n", filePath, renderer: "github"})).some((item) => item.code === "callout"));
});

test("warnings identify missing assets, broken metadata and fences without hiding failures", async () => {
  const filePath = path.resolve("missing-note.md");
  const markdown = '---\nsummary: "Release ![[unfinished"\n---\n\n![missing](missing.png)\n\n```js\nconst x = 1;\n';
  const findings = await inspectMarkdown({markdown, filePath});
  for (const code of ["metadata-markdown", "image", "code-fence"]) assert.ok(findings.some((item) => item.code === code), code);
  assert.ok((await inspectMarkdown({markdown: "---\nsummary: [\n---\n", filePath})).some((item) => item.code === "frontmatter"));
  assert.deepEqual(await inspectMarkdown({markdown: "```inline code```\n", filePath}), []);
  assert.deepEqual(await inspectMarkdown({markdown: 'Nested arrays: [["one"], ["two", "three"]].\n', filePath}), []);
  assert.ok((await inspectMarkdown({markdown: '<img src="missing-html.png">\n', filePath})).some((item) => item.code === "image"));
  assert.deepEqual(await inspectMarkdown({markdown: "```mermaid\ngraph LR; A-->B\n```\n", filePath}), []);
  assert.deepEqual(await inspectMarkdown({markdown: "```mermaid\ngraph LR; A-->B\n```\n", filePath, renderer: "github"}), []);
});

test("published archive images use the archive's files instead of the host filesystem", async () => {
  const filePath = path.resolve("package.zip!docs/README.md"), markdown = "![image](../assets/image.png)\n";
  const report = await inspectMarkdown({markdown, filePath, renderer: "github", assetExists: (name) => name === "../assets/image.png"});
  assert.deepEqual(report, []);
});

test("all Markdown paths are checked; Back and Cancel do not approve publication", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "site-markdown-review-"));
  t.after(() => fs.rm(root, {recursive: true, force: true}));
  await fs.mkdir(path.join(root, "nested"));
  await fs.writeFile(path.join(root, "nested", "note.md"), "==highlight==\n");
  const report = await inspectMarkdownFiles({paths: [root]});
  assert.equal(report.files, 1); assert.ok(report.findings.length);
  assert.equal(await reviewMarkdownWarnings(report, {root, select: async () => "back"}), false);
  await assert.rejects(() => reviewMarkdownWarnings(report, {root, select: async () => "cancel"}));
  assert.equal(await reviewMarkdownWarnings(report, {root, select: async () => "continue"}), true);
});
