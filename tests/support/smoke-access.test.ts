import { describe, expect, it } from 'vitest';

import { smokeOptions } from './smoke-access';

const clientId = 'client-id-value.access';
const clientSecret = 'client-secret-value-0123456789';

describe('deployed-site check options', () => {
  it('checks a public site with no extra headers and keeps traces and the HTML report', () => {
    const options = smokeOptions({ DEPLOYMENT_URL: 'https://www.example.com', GITHUB_ACTIONS: 'true' });
    expect(options.use.extraHTTPHeaders).toBeUndefined();
    expect(options.use.trace).toBe('retain-on-failure');
    expect(options.reporter).toEqual([['github'], ['html', { open: 'never' }]]);
  });

  it('sends the Access service-token headers on every request when both secrets are set', () => {
    const options = smokeOptions({ CF_ACCESS_CLIENT_ID: clientId, CF_ACCESS_CLIENT_SECRET: clientSecret });
    expect(options.use.extraHTTPHeaders).toEqual({
      'CF-Access-Client-Id': clientId,
      'CF-Access-Client-Secret': clientSecret,
    });
  });

  it.each([{ GITHUB_ACTIONS: 'true' }, { CI: 'true' }, { GITLAB_CI: 'true' }, {}])(
    'records no trace and writes no report file that could hold the headers (%o)',
    (ciEnvironment) => {
      const options = smokeOptions({
        ...ciEnvironment,
        CF_ACCESS_CLIENT_ID: clientId,
        CF_ACCESS_CLIENT_SECRET: clientSecret,
      });
      expect(options.use.trace).toBe('off');
      expect(options.use.video).toBe('off');
      const reporters = Array.isArray(options.reporter) ? options.reporter.map(([name]) => name) : [options.reporter];
      expect(reporters.every((name) => name === 'github' || name === 'list')).toBe(true);
      const printable = JSON.stringify({ ...options, use: { ...options.use, extraHTTPHeaders: undefined } });
      expect(printable).not.toContain(clientId);
      expect(printable).not.toContain(clientSecret);
    },
  );

  it.each([
    { CF_ACCESS_CLIENT_ID: clientId },
    { CF_ACCESS_CLIENT_SECRET: clientSecret },
    { CF_ACCESS_CLIENT_ID: clientId, CF_ACCESS_CLIENT_SECRET: '' },
  ])('refuses half a service token without printing its value', (environment) => {
    let message = '';
    try {
      smokeOptions(environment);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain('CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET');
    expect(message).not.toContain(clientId);
    expect(message).not.toContain(clientSecret);
  });
});
