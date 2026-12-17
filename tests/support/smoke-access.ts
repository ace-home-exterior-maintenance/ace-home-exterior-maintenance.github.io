import type { PlaywrightTestConfig } from '@playwright/test';

/**
 * The deployed-site check's request headers, read from CI secrets. The dev site sits behind
 * Cloudflare Access, so its check sends the service token's `CF-Access-Client-Id` and
 * `CF-Access-Client-Secret` headers on every request (`extraHTTPHeaders`). The production check
 * sets neither secret and sends no extra headers.
 *
 * Playwright records request headers in traces and in API call logs, which the HTML report and
 * `test-results/` keep. With headers set, the check records no trace or video and writes only
 * console reporters, whose output the CI log masks. Screenshots show the page, never headers.
 */
const accessHeaders = {
  'CF-Access-Client-Id': 'CF_ACCESS_CLIENT_ID',
  'CF-Access-Client-Secret': 'CF_ACCESS_CLIENT_SECRET',
} as const;

type Environment = Record<string, string | undefined>;
type Reporter = Exclude<PlaywrightTestConfig['reporter'], undefined>;

const resolveAccessHeaders = (environment: Environment): Record<string, string> | undefined => {
  const entries = Object.entries(accessHeaders).map(([header, secret]) => [header, environment[secret] ?? ''] as const);
  const set = entries.filter(([, value]) => value !== '');
  if (set.length === 0) return undefined;
  if (set.length !== entries.length) {
    throw new Error(`Set both ${Object.values(accessHeaders).join(' and ')}, or neither.`);
  }
  return Object.fromEntries(entries);
};

const reporterFor = (environment: Environment, gated: boolean): Reporter => {
  if (gated) return environment.GITHUB_ACTIONS ? [['github']] : [['list']];
  if (environment.GITLAB_CI) {
    return [
      ['list'],
      ['junit', { outputFile: 'test-results/smoke.xml', includeProjectInTestName: true }],
      ['html', { open: 'never' }],
    ];
  }
  if (environment.GITHUB_ACTIONS) return [['github'], ['html', { open: 'never' }]];
  return environment.CI ? [['list'], ['html', { open: 'never' }]] : 'list';
};

export const smokeOptions = (environment: Environment) => {
  const extraHTTPHeaders = resolveAccessHeaders(environment);
  const gated = extraHTTPHeaders !== undefined;
  return {
    reporter: reporterFor(environment, gated),
    use: {
      extraHTTPHeaders,
      screenshot: 'only-on-failure',
      trace: gated ? 'off' : 'retain-on-failure',
      video: 'off',
    },
  } satisfies Pick<PlaywrightTestConfig, 'reporter' | 'use'>;
};
