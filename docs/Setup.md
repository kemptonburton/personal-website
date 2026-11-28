# Setup

Install Node.js 22 or later, clone this repository, and run `npm ci`.
The postinstall hook prepares the shared framework from its pinned public package.
Run `npm run check`, `npm run build`, then
`npm run dev -- --host 127.0.0.1 --port 4321` for local review.

The framework's [README](https://github.com/kemptonburton/modular-website/blob/main/README.md)
and [AI guide](https://github.com/kemptonburton/modular-website/blob/main/AI-USAGE.md)
explain shared-code ownership and updates. This site contains personal content;
DARTWIC's product site and backend live in the private dartwic-website repository.
