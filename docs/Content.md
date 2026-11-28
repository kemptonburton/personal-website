---
created: 2026-10-22T14:42
updated: 2026-10-29T21:00
---
# Website content

Edit content under `resources/`. This guide covers authoring; see [Publishing](Publishing.md)
for external sources and deployment, and [Vault Editing](Vault%20Editing.md) for Obsidian settings.

Categories and areas live in `resources/area-categories`:

```text
area-categories/
  projects/
    category.json
    example-project/
      area.json
      index.md
      custom/
    dacs-box/
      index.md
      images/
  trips/
    category.json
```

Every category folder creates a tab in the personal header. The all-areas view is at `/areas`; category views are at `/areas/projects`, `/areas/trips`, and so on. Area URLs remain `/areas/<area-folder-name>`, so moving an area between categories preserves its URL. Use unique, lowercase, hyphen-separated folder names for categories and areas. Area names must not duplicate category names.

Set `homePage.featuredArea` in `resources/site.config.mjs` to an area ID to feature it on the homepage, using its title, summary, and cover. The remaining areas appear below it. Remove the setting to show the full grid. Header branding, navigation, profile image, and browser-tab icon are configured in the same file. Image assets live under `public/brand/`.

The About page copy is in `resources/pages/about/index.md`. Its introduction photo and page layout are in `src/pages/about.astro`; the story uses the shared Markdown renderer and image galleries.

## Posts and updates

Write each post as a standalone, title-named file directly under `resources/posts/`,
such as `Improving the sensor inputs.md`. The filename supplies the default title;
optional `title` frontmatter overrides it. Set `slug` to keep a stable URL if the file is renamed:

```markdown
---
slug: improving-the-sensor-inputs
summary: What changed and what I learned.
date: 2026-09-08
draft: true
area: dacs-box
tags: [hardware, update]
---

Your post goes here.

## What changed

Write as much or as little as you need.
```

Omit `area` for a general post; otherwise use an existing area's folder name. Set `draft: false` to publish. Drafts and future-dated posts are excluded from routes, search, the explorer, and all feeds, including in development. Dates display in UTC so date-only values don't shift a day. On the static production site, a future-dated post becomes visible on the first build after its date.

Published posts appear in the Posts tab, the homepage's latest-posts section, and Recent.
General posts use `/posts/<slug>`; area posts use `/areas/<area>/posts/<slug>` and
appear in that area's posts view. Without `slug`, the URL ID is derived from the filename.
Posts use the same Markdown, galleries, image viewer, explorer, and table of contents as area articles.

Put supporting images and data in `resources/posts/_attachments/`, which is outside
the post list. Reference an image as `![Description](./_attachments/photo.jpg)`.
The first image in the rendered post becomes its list thumbnail; a post without an
image keeps a text-only entry.


## Areas

To add a single-page area, create `resources/area-categories/<category>/<area>/index.md`:

```markdown
---
title: My Project
summary: What I built and why.
cover: images/cover.jpg
coverAlt: A description of the project photograph
coverFit: contain
badges: [hardware, engineering]
updated: 2026-09-07
organization: My team
role: Project lead
period: January – June 2026
---

Your writeup goes here.

## Background

![A description of the image](./images/cover.jpg)

*An optional image caption.*
```

Put the images beside the Markdown in the area's `images` folder. A single `index.md` opens directly. Adding other Markdown pages, including nested ones, creates a collection with links to those pages. An optional `area.json` can override metadata, set `entry` to `document`, `collection`, or `custom`, or select a custom `component` path relative to the area folder. Product websites can supply custom pages and headers through their own overrides.

A category needs no configuration. An optional `category.json` sets its display title, summary, and numeric sort order. An empty category still has a tab and an empty-state page; commit a `category.json` to preserve an otherwise empty folder in Git.

The development server refreshes the category registry when folders, entry metadata, or pages change. Production builds discover the current folder structure automatically. No header or central area registration needs editing.

The former Field Notes and Alpine Journal examples are retained under `resources/examples/areas`, outside the published content collection.

Area documents use a centered reading layout with a category explorer on the left and an automatic table of contents on the right. On smaller screens, both panels become collapsible controls above the article. The title, summary, and optional organization, role, and period appear in the page header. Use level-two and level-three headings for article sections; they populate the table of contents. Documents that supply their own level-one title can still do so without a duplicate title above it.

Place an italic paragraph immediately below an image to make a figure caption. Consecutive images and their captions form a responsive gallery; every image can be opened in a larger preview. Images keep their full proportions. Documentation and personal areas share these Markdown rules, including side-by-side galleries on larger screens and a single column on mobile. Custom areas can still supply their own layouts.

Use a fenced `mermaid` block for flowcharts and other Mermaid diagrams:

````markdown
```mermaid
flowchart LR
    Sensor --> Engine --> Interface
```
````

The website renders diagrams as SVG in the current light or dark theme. Wide horizontal flowcharts automatically use a stacked layout when it fits the text column better; the original source stays unchanged. Labels retain a readable size, with horizontal scrolling inside the column for diagrams that still need more room. Click to enlarge and zoom using the existing image viewer. Open **Diagram source** to read or copy the original code. If JavaScript is unavailable or rendering fails, the source remains readable. Mermaid loads locally only on pages that contain diagrams.


See [Architecture](Architecture.md#shared-reading-surfaces) for the shared navigation,
Markdown rendering, and style sources used by both areas and product documentation.
