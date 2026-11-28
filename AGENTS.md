# personal-website instructions

This website consumes the shared **@kemptonburton/modular-website** library.
Before editing, read [the library README](https://github.com/kemptonburton/modular-website/blob/main/README.md)
and [AI usage guide](https://github.com/kemptonburton/modular-website/blob/main/AI-USAGE.md).
When available locally, read `../modular-website/AGENTS.md` and `AI-USAGE.md` too.

Read `modular-website.json` to identify site-owned overrides. Files listed in the
library's `framework-files.json` and absent from `overrides` are generated and
Git-ignored. Fix shared behavior in `modular-website/framework/`, push the library,
then update the exact dependency pin and lockfile in all affected websites.
Do not patch generated files or add an override to hide a shared fix.

Content, branding, custom product pages, and declared overrides belong here.
Preserve concurrent edits. Keep private product code out of public repositories.
Run `npm run framework:prepare`, `npm run check`, and `npm run build` before
starting the final dev server. Shared UI changes require reviewing affected
pages across all three sites. Normal ports: personal 4321, DARTWIC 4322, Flex 4323.

Automatic Vercel deployments are intentionally disabled during local review.
Do not publish, enable auto-deployment, or change domains until requested.

The local private/pre-split-main and dev/supabase-keepalive branches contain private
legacy history. Never push these to origin or use push --all/--mirror. Public
origin receives only main; legacy history belongs to the private archive remote.
