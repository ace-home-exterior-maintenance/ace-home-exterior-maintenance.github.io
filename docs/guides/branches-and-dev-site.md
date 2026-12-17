# Branches, the dev site and promotion

The site has two long-lived branches. `main` is the live site at
[www.acehomeexterior.com](https://www.acehomeexterior.com). `dev` is the
private dev site at [dev.acehomeexterior.com](https://dev.acehomeexterior.com),
where larger changes are previewed before they go live. Pick the flow by the
size of the change.

## Small changes: branch from and merge to `main`

Small text and content changes (a price, a sentence, a new service area, a
dependency update) work as they always have:

1. Branch from `main`.
2. Open a pull request into `main`. The checks run on it.
3. Merge it. The push to `main` deploys the live site.

CMS saves and Dependabot pull requests always target `main`; leave them there.
They reach `dev` through the sync pull request below.

## Larger changes: branch from and merge to `dev`

A change that needs a preview first (a new section, a redesign, a new
integration) goes through `dev`:

1. Branch from `dev`.
2. Open a pull request into `dev`. The checks run on it; it never deploys.
3. Merge it when it is reviewed. Each push to `dev` runs every check, builds
   the dev site, deploys it through the `staging` environment and checks the
   deployed site through Cloudflare Access with CI's service token.

The dev build is not the live build: every page is `noindex`, `robots.txt`
disallows everything, and it has no sitemap, no JSON-LD and no `/admin` (the
CMS edits `main` only).

## Promote `dev` to `main`

When the work on `dev` is ready to go live, open a pull request from `dev`
into `main`. Merge it with **Create a merge commit**, never **Squash and
merge** or **Rebase and merge**. A merge commit keeps `dev`'s commits in
`main`'s history, so the next sync finds nothing new and later promotions don't
conflict with work that is already live. A squash would leave `dev` looking
unmerged and replay the same changes as conflicts.

## The sync pull request: keeping `dev` current

[`.github/workflows/sync-dev.yml`](../../.github/workflows/sync-dev.yml) runs
whenever `main` moves:

- When `dev` already contains every commit on `main`, it does nothing.
- Otherwise it opens one pull request titled **Sync main into dev**, from `main`
  into `dev`. While that pull request is open, later pushes to `main` update it
  instead of opening another.

It uses only the workflow's `GITHUB_TOKEN`, with read access to contents and
write access to pull requests. It never merges and never force-pushes: a person
reviews and merges the sync pull request, also with **Create a merge commit**.

If the sync pull request has conflicts, don't use GitHub's conflict editor: it
would commit the resolution to `main`. Instead branch from `dev`, merge `main`
into that branch, resolve the conflicts, and open a pull request into `dev`.
Once it merges, the sync pull request closes on its own or has nothing left to
carry.

A pull request opened with `GITHUB_TOKEN` doesn't start other workflows, so
the sync pull request shows no checks at first. Close and reopen it to run
them; the push to `dev` after it merges runs them in full either way.

## Get access to the dev site

The dev site sits behind Cloudflare Access, so the address alone shows a sign-in
page. To get access, ask an RM operator to add your email address to the dev
site's Access policy. Then open
[dev.acehomeexterior.com](https://dev.acehomeexterior.com) and sign in with
that address.
