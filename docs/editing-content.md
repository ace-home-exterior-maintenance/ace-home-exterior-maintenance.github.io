# Editing the site's content

Every word on the site, and the business details, lives in Markdown files
under `src/content/`. You can change them in the content manager at `/admin/`
on the live site, without touching code. Each save becomes a pull request on
GitHub; publishing merges it once the checks pass, and the live site updates a
few minutes later.

Developers can edit the same files directly; the
[getting-started guide](guides/getting-started.md#content) describes the
collections and their rules.

## Sign in

The content manager signs in with a GitHub fine-grained personal access token.
Create one once, on the GitHub account that will make the edits:

1. On GitHub, open **Settings**, **Developer settings**, **Personal access
   tokens**, **Fine-grained tokens** and choose **Generate new token**.
2. Name it (for example "Ace content manager") and choose an expiration date.
   Put a reminder in your calendar to make a new one before it expires.
3. Set **Resource owner** to `ace-home-exterior-maintenance`.
4. Under **Repository access** choose **Only select repositories** and pick
   `ace-home-exterior-maintenance.github.io`. Give it no other repository.
5. Under **Repository permissions** set **Contents** to **Read and write** and
   **Pull requests** to **Read and write**. GitHub adds **Metadata: Read-only**
   by itself. Leave every other permission at **No access**.
6. Generate the token and copy it. GitHub shows it only once. If the
   organization reviews token requests, an owner has to approve it first.

Open `/admin/` on the live site, choose **Sign In Using Access Token**, paste
the token into **Personal Access Token** and choose **Sign In**. The browser
remembers it until you choose **Sign Out**. Treat the token like a password:
anyone holding it can change the site's files. If it leaks, delete it on the
same GitHub settings page and make a new one.

To publish (merge) your own changes, your GitHub account also needs write
access to the repository. Without it you can save and send entries for review,
and someone with access publishes them.

## Where each part of the page is edited

The **Contents** list on the left shows the collections below, by their label
in the content manager. "Page sections" and "Business" are fixed files: you can
edit them but not add or delete them. The other collections hold one entry per
card or list item, and their **Order** field sets the position on the page
(lower numbers come first).

| Part of the page                                                     | Content manager                                  | File                                  |
| -------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------- |
| Business name, phone, email, base city, browser tab and search text  | **Business**, then **Business details**          | `src/content/business.md`             |
| Header: navigation links, the phone menu's labels and the skip link  | **Page sections**, then **Header**               | `src/content/sections/header.md`      |
| Hero (top band): heading, intro, button, call link and promises      | **Page sections**, then **Hero**                 | `src/content/sections/hero.md`        |
| Services heading, the main service's eyebrow and the rounds button   | **Page sections**, then **Services**             | `src/content/sections/services.md`    |
| Each service card, the turf care details and its rounds              | **Services**, one entry per service              | `src/content/services/<name>.md`      |
| Mowing plans heading, pricing note, plan button and steps list name  | **Page sections**, then **Mowing plans**         | `src/content/sections/plans.md`       |
| Each mowing plan card                                                | **Mowing plans**, one entry per plan             | `src/content/plans/<name>.md`         |
| The "How it works" steps under the plans                             | **How it works steps**, one entry per step       | `src/content/process-steps/<name>.md` |
| "Where we work" band heading and intro                               | **Page sections**, then **Service areas**        | `src/content/sections/areas.md`       |
| The cities listed in that band, the footer and search results        | **Service areas**, one entry per city            | `src/content/areas/<name>.md`         |
| Quote form: heading, intro, field labels, hints, errors and messages | **Page sections**, then **Quote form**           | `src/content/sections/quote.md`       |
| Footer: areas line and copyright                                     | **Page sections**, then **Footer**               | `src/content/sections/footer.md`      |
| The "page not found" page                                            | **Page sections**, then **Page not found (404)** | `src/content/sections/not-found.md`   |

Some things to know about particular fields:

- **Placeholders.** Text may contain `{name}`, `{phone}`, `{email}`,
  `{baseCity}`, `{region}`, `{nearbyAreas}` and `{otherAreas}`, which the site
  fills in from the business details and service areas. Some fields also take
  `{count}`, `{plan}`, `{year}` or `{retryLink}`; the help under the field says so. Type them
  exactly, braces included. An unknown placeholder fails the checks.
- **Base city** picks one of the service areas. The site uses it for the
  "Based in" line and to build `{nearbyAreas}`.
- **Main service** shows a service in the large card above the others; lawn
  mowing has it today.
- **Photo** replaces the icon in the main service's card. Only the main service
  may have one. Upload a landscape photo the business owns; the site makes the
  smaller copies phones need. **Description** is required: one line saying
  what the photo shows, read out to people who can't see it.
- **Quote form option** adds a service to the quote form's service list. Its
  **Value** is lowercase words joined by hyphens, for example `turf-care`.
- **Rounds** are the dated treatments in the turf care panel. Only one service
  may have rounds.
- **Badge** marks a mowing plan as the featured (green) card. **Quote form
  value** is the option the plan's button selects in the quote form, for
  example `weekly-mowing`; changing it changes links people may have saved.
- Links (**Link** fields) are page paths such as `/#plans` or `/#quote`.
- **Retry prompt** is the sentence that holds the quote form's retry link;
  `{retryLink}` marks where the **Retry link** text goes, so the sentence's
  punctuation is yours.
- The email the quote form opens (its subject and the field names in its body)
  is set in code, not in the content manager, so the messages the business
  receives keep the same shape.

New services, plans, steps and areas get their file name from their title or
name. A new service or plan appears on the page in the position its **Order**
gives it; give each entry in a collection a different order.

## Save, review and publish

The content manager uses an editorial workflow: nothing reaches the live site
until it is published.

1. Open an entry, make the change and choose **Save**. The content manager
   saves it as a **Draft**: a branch named `cms/<collection>/<slug>` (for
   example `cms/services/turf-care`) and a pull request titled like
   `content(services): update turf-care`. GitHub then runs the site's checks
   on it.
2. Choose **Send for Review** to move it to **In Review**, or **Mark as Ready**
   when it is ready to go. The **Editorial Workflow** board lists every
   unpublished entry by status; you can drag an entry between columns.
3. Choose **Review on GitHub** to see the pull request: the changed lines and
   the result of each check.
4. When every check has passed, choose **Publish Entry**. That merges the pull
   request into `main`, which builds and deploys the site. The change is live
   a few minutes later.

Saves always go to `main`, the live site, even while larger work is being
previewed on the private dev site; an automatic pull request carries them into
the dev site afterwards. See
[branches and the dev site](guides/branches-and-dev-site.md).

To drop an unpublished change, choose **Discard Changes**; the published
version stays as it is.

The first time you save an entry, the pull request may show more changed lines
than you typed. The content manager rewrites the whole file: it adds fields the
file left out with their default values (for example `featured: false` on a
service), and it drops comments (lines starting with `#`). That is expected and
harmless.

## When a check fails

A red cross on the pull request means the change would break the site, so it
must not be published. Open **Review on GitHub**, choose the failed check and
read the first error. The usual causes are content mistakes:

- a required field left blank, or text that is only spaces;
- two services, plans or steps with the same **Order**, or two with the same
  quote form value;
- a placeholder spelled wrong, such as `{phone number}`;
- a second service with **Rounds**;
- a **Photo** on a service that isn't the **Main service**, or one without a
  **Description**;
- a **Value** or **Quote form value** that isn't lowercase words joined by
  hyphens; or
- a page that no longer passes the browser or accessibility tests, for
  example after a navigation link's target was changed.

Fix the entry in the content manager and save again. The save updates the same
pull request and the checks run again. If the error doesn't point at your
change, ask a developer before publishing.

## Undo a published change

To put back a published change, open its merged pull request on GitHub (the
repository's **Pull requests** tab, **Closed**) and choose **Revert**. GitHub
opens a new pull request that undoes it; merge it once its checks pass, and the
live site goes back. You can also edit the entry again in the content manager:
its **History** shows earlier versions to copy from.
