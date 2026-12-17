import { defineConfig, devices } from '@playwright/test';

import { smokeOptions } from './tests/support/smoke-access';

const deploymentUrl = process.env.DEPLOYMENT_URL ?? 'https://deployment.invalid/';
// Adds the Access headers from CI secrets when they are set; see tests/support/smoke-access.ts.
const { reporter, use } = smokeOptions(process.env);

export default defineConfig({
  testDir: './tests/smoke',
  testMatch: '**/*.spec.ts',
  outputDir: 'test-results/smoke',
  forbidOnly: true,
  retries: 2,
  reporter,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: deploymentUrl,
    ...use,
  },
});
