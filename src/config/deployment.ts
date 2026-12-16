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

const deployments: Readonly<Record<Deployment['name'], Readonly<Deployment>>> = Object.freeze({
  production: Object.freeze({ name: 'production', indexable: true, cms: true }),
  dev: Object.freeze({ name: 'dev', indexable: false, cms: false }),
});

const isDeploymentName = (value: string): value is Deployment['name'] => Object.hasOwn(deployments, value);

export const resolveDeployment = (value: string | undefined): Readonly<Deployment> => {
  const name = value === undefined || value === '' ? 'production' : value;
  if (isDeploymentName(name)) return deployments[name];
  throw new TypeError(`${deploymentVariable} must be unset, "production" or "dev", not "${value}".`);
};

export const deployment = resolveDeployment(process.env[deploymentVariable]);
