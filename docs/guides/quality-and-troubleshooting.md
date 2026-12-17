# Quality checks, dependency updates, and troubleshooting

The project keeps Forge's fast focused commands and one complete
release-blocking command. Run commands from the repository root. For the checks
each kind of change needs, see [AGENTS.md](../../AGENTS.md#checks-by-change).

## Choose the right check

```sh
npm run quality:static
npm run quality:core
npm run quality
```

- `quality:static` checks formatting, code, CSS, Markdown, spelling, unused code,
  types, and Astro diagnostics.
- `quality:core` adds coverage-enforced unit tests, a production build, and
  required-output validation.
- `quality` adds Playwright browser/accessibility tests and Lighthouse budgets.

Use the focused command while developing and run `npm run quality` before
requesting review. The complete pipeline stops at the first failure.

`npm run test:e2e` and `npm run lighthouse:ci` do not build; they serve the
existing `dist/` with `astro preview`. Run `npm run build` first or you will
test stale output.

## Fix common failures

### Installation fails

Confirm the Node.js and npm versions satisfy `package.json`, then retry the
committed graph:

```sh
npm ci
```

Do not delete or regenerate `package-lock.json` merely to bypass an error. If a
dependency intentionally changes, use npm to update the manifest and lockfile
together and review the resulting install scripts and package contents.

### Formatting or linting fails

Apply the available safe fixes, then rerun the reported check:

```sh
npm run format:fix
npm run lint:code:fix
npm run lint:css:fix
npm run lint:markdown:fix
```

Spelling, type, accessibility, and behavioral failures require a deliberate
source or dictionary change; do not suppress them without documenting why.

### Type checking or Astro diagnostics fail

Run `npm run typecheck` for focused output. Check collection data against its
schema (`src/content.config.ts` and `src/lib/content/`), import paths and
component props before changing compiler settings. A content entry that fails
its schema fails `npm run build`.

### A unit test sees no content

`getCollection()` returns an empty list under Vitest because there is no
content layer. Unit-test schemas and pure helpers in `src/lib/`, read content
files with `parseFrontmatter()` from `astro/markdown`, and render sections with
the Astro container after mocking `src/content/entries.ts`. Coverage for `src/lib/`,
`src/config/` and `src/content.config.ts` must stay at 100%.

### A browser test fails

Install the browsers required by the committed Playwright package when working
on a new machine. Local runs use Chromium, Firefox and WebKit:

```sh
npx playwright install chromium firefox webkit
```

Rebuild, then rerun `npm run test:e2e`. Playwright starts its own preview on
port 4321. If another preview already holds that port, pick a free one:

```sh
PLAYWRIGHT_PORT=5432 npm run test:e2e
```

Desktop WebKit only moves focus to links with Alt+Tab, so keyboard tests use a
`browserName === 'webkit'` branch. Screenshots and traces are written to
`test-results/`; the HTML report is written to `playwright-report/`. Both are
generated and ignored. CI retains them for failed runs.

### Lighthouse fails

Run `npm run lighthouse:ci` and inspect `.lighthouseci/`. The runner always
uses port 4321; if another preview is listening there, Lighthouse audits the
wrong site or an error page, so check `lsof -nP -iTCP:4321 -sTCP:LISTEN` first.
Confirm the test used a fresh production build, then compare the failing route and resource type with
`docs/performance-budget.md`. Optimize the change or document a deliberately
reviewed budget revision; do not raise a threshold only to pass CI. Unexpected
CSS growth usually means a daisyUI component name appeared in markup; see the
`exclude` list in `src/styles/global.css`.

### A content pull request from the CMS fails

Saves from `/admin/` arrive as `cms/<collection>/<slug>` pull requests and run
the same checks as any other change. Most failures are content mistakes the
`src/lib/` parsers reject (blank text, a duplicate order, an unknown
placeholder); fixing the entry in the CMS and saving again updates the pull
request. [Editing content](../editing-content.md#when-a-check-fails) explains
this for the owner. A CMS save also adds model defaults (such as
`featured: false`) and drops frontmatter comments, so expect extra lines in a
file's first CMS edit.

### The CMS test fails

`tests/cms.spec.ts` edits entries in the built `/admin/` and compares each
save with `oxfmt` output and model field order. After changing a content
model, rebuild before running it. If the CMS labels changed, update the test's
labels and [editing content](../editing-content.md); its unit test checks the
guide names every collection and file.

### The build succeeds but output is incomplete

Run `npm run validate:build`. It verifies the required pages and supporting
files and scans generated text for unresolved starter values. It reads
`DEPLOYMENT` to know which build it is checking, so run it with the same
value the build used: `DEPLOYMENT=dev npm run validate:build` after a dev
build, and without the variable after a production build. Add an output to
the validator when introducing a route that is part of the public contract.

### The site does not deploy

Open the `Project Continuous Integration` workflow first. Deployment depends
directly on every applicable source and artifact check. If they pass, inspect
the `production` environment secrets, the Cloudflare Pages project (it must be
a Direct Upload project named `ace-home-exterior-maintenance` with production
branch `main`) and the custom domain, rather than bypassing a failed
dependency. The README's [infrastructure handoff](../../README.md#infrastructure-handoff)
lists what must exist.

## Review dependency updates

Dependabot proposes one grouped npm pull request and one grouped GitHub Actions
pull request a month, majors included, plus grouped security fixes as
advisories land. A failing package in a group blocks the whole pull request:
fix it there, or add an `ignore` rule with a reason. Before merging one:

1. read the upstream release notes and security advisory;
2. confirm the supported Node.js range and licenses remain acceptable;
3. review changes to `package.json` and `package-lock.json` together;
4. run `npm run audit`, `npm run quality`, and any affected manual check; and
5. review the project checks and all security findings before merging.

CodeQL and dependency findings report through GitHub code scanning and
Dependabot alerts rather than blocking ordinary pull requests. Actionlint and
Zizmor block workflow changes with syntax or security defects. `npm run audit`
remains an explicit release gate and must pass—or use a reviewed, justified,
time-bounded exception—before publishing a release.

High-severity audit exceptions are documented narrowly in `audit-ci.jsonc` and
`docs/performance-budget.md`. Review their expiry and exposure; do not copy an
exception to silence an unrelated advisory.

## Ask for help safely

When reporting a reproducible problem, include the Node.js and npm versions,
operating system, exact command, error output, and the smallest safe reproduction.
Remove tokens, repository secrets, private URLs, and unpublished content. Follow
the upstream Forge `SECURITY.md` process for vulnerabilities in Forge itself
rather than opening a public issue.
