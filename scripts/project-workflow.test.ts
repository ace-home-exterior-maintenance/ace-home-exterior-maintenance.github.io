import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

interface Step {
  name?: string;
  uses?: string;
  run?: string;
  if?: string;
  env?: Record<string, string>;
  with?: Record<string, unknown>;
}

interface Job {
  needs?: string[];
  if?: string;
  env?: Record<string, string>;
  environment?: { name: string; url?: string };
  steps: Step[];
}

interface Workflow {
  on: { push: { branches: string[] }; pull_request: { branches: string[] } };
  jobs: Record<string, Job>;
}

const workflowUrl = new URL('../.github/workflows/project.yml', import.meta.url);
const workflow = parse(readFileSync(workflowUrl, 'utf8')) as Workflow;
const job = (id: string): Job => {
  const found = workflow.jobs[id];
  if (!found) throw new Error(`project.yml has no ${id} job.`);
  return found;
};
const stepEnv = (id: string) =>
  Object.assign({}, ...job(id).steps.map((step) => step.env ?? {})) as Record<string, string>;
const runs = (id: string) =>
  job(id)
    .steps.map((step) => step.run ?? '')
    .join('\n');

const devPushOnly = "github.event_name == 'push' && github.ref == 'refs/heads/dev'";
const mainPushOnly = "github.event_name == 'push' && github.ref == 'refs/heads/main'";
const checks = [
  'format',
  'spellcheck',
  'lint-code',
  'lint-styles',
  'lint-markdown',
  'audit-unused',
  'typecheck',
  'unit-tests',
  'build',
  'validate-build',
  'browser-tests',
  'lighthouse',
];

describe('project workflow: dev site', () => {
  it('runs every check on pushes to dev and on pull requests into it', () => {
    expect(workflow.on.push.branches).toEqual(['main', 'dev']);
    expect(workflow.on.pull_request.branches).toEqual(['main', 'dev']);
  });

  it('builds and validates a separate dev artifact with the dev flag, only for dev pushes', () => {
    const build = job('build-dev');
    expect(build.if).toContain(devPushOnly);
    expect(build.env).toEqual({ DEPLOYMENT: 'dev' });
    expect(runs('build-dev')).toContain('npm run build');
    expect(runs('build-dev')).toContain('npm run validate:build');
    expect(build.steps.some((step) => step.with?.name === 'build-dev-dist')).toBe(true);
    // The production build and its checks stay unflagged.
    for (const id of ['build', 'validate-build', 'browser-tests', 'lighthouse']) {
      expect(job(id).env?.DEPLOYMENT).toBeUndefined();
      expect(stepEnv(id).DEPLOYMENT).toBeUndefined();
    }
  });

  it('checks the dev artifact against the Lighthouse budgets as a dev build', () => {
    expect(job('lighthouse-dev').needs).toContain('build-dev');
    expect(job('lighthouse-dev').if).toContain(devPushOnly);
    expect(job('lighthouse-dev').env).toEqual({ DEPLOYMENT: 'dev' });
    expect(job('lighthouse-dev').steps.some((step) => step.with?.name === 'build-dev-dist')).toBe(true);
  });

  it('deploys the dev artifact through staging to the dev Pages project after every check', () => {
    const deploy = job('deploy-dev');
    expect(deploy.if).toBe(devPushOnly);
    expect(deploy.needs).toEqual(expect.arrayContaining([...checks, 'build-dev', 'lighthouse-dev']));
    expect(deploy.environment).toEqual({ name: 'staging', url: 'https://dev.acehomeexterior.com' });
    expect(deploy.steps.some((step) => step.with?.name === 'build-dev-dist')).toBe(true);
    const script = runs('deploy-dev');
    expect(deploy.env).toEqual({ PAGES_PROJECT: 'ace-home-exterior-maintenance-dev', PAGES_BRANCH: 'dev' });
    expect(script).toContain('\' "$PAGES_PROJECT" "$PAGES_BRANCH"');
    expect(script).toContain('data.result?.production_branch !== branch || data.result?.source');
    expect(script).toContain('"$PAGES_PROJECT" > "$deploymentDirectory/wrangler.json"');
    expect(script).toContain('--project-name "$PAGES_PROJECT" --branch "$PAGES_BRANCH"');
    expect(script).not.toContain('ace-home-exterior-maintenance-dev');
    expect(script.indexOf('production_branch')).toBeLessThan(script.indexOf('pages deploy'));
  });

  it('checks the deployed dev site through Access with the staging service token', () => {
    const smoke = job('smoke-dev');
    expect(smoke.if).toBe(devPushOnly);
    expect(smoke.needs).toEqual(['deploy-dev']);
    expect(smoke.env).toEqual({ DEPLOYMENT_URL: 'https://dev.acehomeexterior.com' });
    expect(smoke.environment).toEqual({ name: 'staging', url: '${{ env.DEPLOYMENT_URL }}' });
    const check = smoke.steps.find((step) => step.run?.includes('npm run test:smoke'));
    expect(check?.env).toEqual({
      CF_ACCESS_CLIENT_ID: '${{ secrets.CF_ACCESS_CLIENT_ID }}',
      CF_ACCESS_CLIENT_SECRET: '${{ secrets.CF_ACCESS_CLIENT_SECRET }}',
    });
    expect(check?.run).toContain('test -n "$CF_ACCESS_CLIENT_ID"');
    expect(check?.run).toContain('test -n "$CF_ACCESS_CLIENT_SECRET"');
  });

  it('never prints the Access secrets or uploads evidence that could hold them', () => {
    const smoke = job('smoke-dev');
    // Only the check step reads the secrets.
    const readers = smoke.steps.filter((step) => JSON.stringify(step).includes('CF_ACCESS_CLIENT'));
    expect(readers).toHaveLength(1);
    expect(readers[0]?.run).not.toMatch(/echo|printf|printenv|set -x|\benv\b/);
    // Failure evidence is screenshots only: no trace, HTML report or call log.
    const uploads = smoke.steps.filter((step) => step.uses?.startsWith('actions/upload-artifact@'));
    expect(uploads).toHaveLength(1);
    expect(uploads[0]?.with?.path).toBe('./test-results/**/*.png');
  });
});

describe('project workflow: production is unchanged', () => {
  it('deploys and checks production only from main pushes', () => {
    expect(job('deploy').if).toBe(mainPushOnly);
    expect(job('deploy').environment).toEqual({ name: 'production', url: 'https://www.acehomeexterior.com' });
    expect(runs('deploy')).toContain("--project-name 'ace-home-exterior-maintenance' --branch 'main'");
    expect(job('smoke-deployed').if).toBe(mainPushOnly);
    expect(JSON.stringify(job('smoke-deployed'))).not.toContain('CF_ACCESS');
  });

  it('keeps the dev secrets and flag out of every other job', () => {
    for (const [id, other] of Object.entries(workflow.jobs)) {
      if (id.endsWith('-dev')) continue;
      expect(JSON.stringify(other)).not.toMatch(/CF_ACCESS|DEPLOYMENT: dev|"DEPLOYMENT":"dev"|staging/);
    }
  });
});
