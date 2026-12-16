/**
 * The deployment this build is for, resolved once from the `DEPLOYMENT` build environment
 * variable. Unset (local dev, pull request builds, the production deploy) or `production` builds
 * the public site. `dev`, set only by the dev deploy job, builds a private preview: every page is
 * `noindex, nofollow`, `robots.txt` disallows everything, and there is no sitemap, JSON-LD or
 * `/admin` content manager. Pages, the admin route and the SEO head read `deployment`; nothing
 * else reads the variable.
 */
export interface Deployment {
  name: 'production' | 'dev';
  /** Search engines may index the site: robots allow it, and the sitemap and JSON-LD are built. */
  indexable: boolean;
  /** The `/admin` content manager and its formatter assets are built. */
  cms: boolean;
}

const deploymentVariable = 'DEPLOYMENT';

export const resolveDeployment = (value: string | undefined): Deployment => {
  if (value === undefined || value === '' || value === 'production') {
    return Object.freeze({ name: 'production', indexable: true, cms: true });
  }
  if (value === 'dev') return Object.freeze({ name: 'dev', indexable: false, cms: false });
  throw new TypeError(`${deploymentVariable} must be unset, "production" or "dev", not "${value}".`);
};

export const deployment = resolveDeployment(process.env[deploymentVariable]);
