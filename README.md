# Personal Website

Kempton Burton's portfolio, areas, personal posts, and custom pages.

This site uses the shared [Modular Website](https://github.com/kemptonburton/modular-website)
Astro framework. Read its [README](https://github.com/kemptonburton/modular-website/blob/main/README.md)
and [AI usage guide](https://github.com/kemptonburton/modular-website/blob/main/AI-USAGE.md)
before changing shared code; this site's [AGENTS.md](AGENTS.md) explains ownership.

## Local development

Use Node.js 22 or later. From a clean checkout:

```powershell
npm ci
npm run check
npm run build
npm run dev -- --host 127.0.0.1 --port 4321
```

The local preview is http://localhost:4321. Preparation runs automatically before
these commands. Complete builds/checks before starting the review dev server.

## Source ownership

- `resources/site.config.mjs`: site branding, navigation, content sources and docsets.
- `resources/`, `public/`, and custom source files: site-owned content and presentation.
- `modular-website.json`: optional route groups and explicit site-owned overrides.
- Shared generated `src/` and `scripts/` paths: ignored by Git; edit the library source.
- `package.json` and `package-lock.json`: pinned framework version and dependencies.

For shared changes, push the library first, update this site's exact dependency pin
and lockfile, and check all affected websites. Do not commit a local `file:` dependency.

## Vercel

Project: `personal-website` in the `kempton-burton` team. Framework: Astro; build command:
`npm run build`; output: `dist`; install: `npm ci`; development: `npm run dev`.
Production: https://kemptonburton.com. Deploy the reviewed `main` commit from this
new public repository. Automatic Git deployments remain disabled by
`git.deploymentEnabled: false`; a source push alone does not publish the website.
Legacy DARTWIC pages redirect permanently to https://dartwic.com.

### Account maintenance

The existing daily database keepalive remains on this Vercel project at
`/api/backend/supabase-keepalive` (`0 12 * * *`). This small server-only adapter is
independent of the product website and preserves the existing protected Secret
variables during the split. Vercel production provides `CRON_SECRET`,
`SUPABASE_KEEPALIVE_SECRET`, and the HTTPS `SUPABASE_KEEPALIVE_URL` Config variable.
Never put these credentials in Astro's public environment or commit environment
files. Unauthenticated calls return 401; the endpoint reports success only after
the configured upstream confirms its probe. Run `node --test test/keepalive.test.mjs`
to check authentication and upstream handling without real credentials.
