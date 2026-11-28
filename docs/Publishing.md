# Publication

Run `npm run check` and `npm run build` before publication. Review the local site
and commit the content, configuration, dependency pin and lockfile. The website
menu (`npm run site:menu`) manages preview and preparation workflows.

Vercel auto-deployments are intentionally disabled while the split is reviewed.
Publishing requires a deliberate request: remove the project ignored-build command
and enable `git.deploymentEnabled` only when ready. Do not change the existing
production deployment or domains during local review.

DARTWIC documentation snapshots, release publication and licensing cron now belong
to the private dartwic-website repository. The shared library owns reusable
versioning and publication tools; see its README and AI-USAGE.md before editing.
