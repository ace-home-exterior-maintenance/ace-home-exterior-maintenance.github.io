// cspell:ignore esac pipefail
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';

interface Step {
  name?: string;
  uses?: string;
  run?: string;
  env?: Record<string, string>;
}

interface Job {
  permissions?: Record<string, string>;
  steps: Step[];
}

interface Workflow {
  on: Record<string, unknown>;
  permissions: Record<string, string>;
  concurrency: { group: string; 'cancel-in-progress': boolean };
  jobs: Record<string, Job>;
}

const source = readFileSync(new URL('../.github/workflows/sync-dev.yml', import.meta.url), 'utf8');
const workflow = parse(source) as Workflow;
const jobs = Object.values(workflow.jobs);
const steps = jobs.flatMap((job) => job.steps);
const script = steps.find((step) => step.run)?.run ?? '';

describe('sync main into dev workflow', () => {
  it('runs only when main moves', () => {
    expect(workflow.on).toEqual({ push: { branches: ['main'] } });
  });

  it('runs one sync at a time without cancelling a queued one', () => {
    expect(workflow.concurrency['cancel-in-progress']).toBe(false);
    expect(workflow.concurrency.group).not.toContain('github.ref');
  });

  it('grants only read access to contents and write access to pull requests', () => {
    expect(workflow.permissions).toEqual({});
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.permissions).toEqual({ contents: 'read', 'pull-requests': 'write' });
  });

  it('uses only GITHUB_TOKEN and no actions or secrets', () => {
    expect(steps.every((step) => step.uses === undefined)).toBe(true);
    const secrets = [...source.matchAll(/secrets\.(\w+)/g)].map((match) => match[1]);
    expect(new Set(secrets)).toEqual(new Set(['GITHUB_TOKEN']));
  });

  it('never merges or force-pushes', () => {
    expect(script).not.toMatch(/\/merge\b|\/merges\b|gh pr merge|git (push|merge)|--force|\bforce=/);
  });

  it('keeps workflow expressions out of the script body', () => {
    expect(script).not.toContain('${{');
  });
});

describe('sync main into dev script', () => {
  let directory: string | undefined;

  afterEach(() => {
    if (directory) rmSync(directory, { recursive: true, force: true });
    directory = undefined;
  });

  // Runs the workflow's script against a stub `gh` that answers the compare
  // and pull request lookups, and records every call it receives.
  const run = (answers: { compare: string; compareStatus?: number; openPulls: string }) => {
    directory = mkdtempSync(join(tmpdir(), 'sync-dev-'));
    const log = join(directory, 'calls.log');
    const gh = join(directory, 'gh');
    writeFileSync(
      gh,
      `#!/usr/bin/env bash
printf '%s\\n' "$*" >> ${JSON.stringify(log)}
case "$*" in
  *compare/*) printf '%s' ${JSON.stringify(answers.compare)}; exit ${answers.compareStatus ?? 0} ;;
  *"pulls?"*|*"pulls "*|*pulls) if [[ "$*" == *"--method POST"* ]]; then echo created; else printf '%s' ${JSON.stringify(answers.openPulls)}; fi ;;
esac
`,
    );
    chmodSync(gh, 0o755);
    const result = spawnSync('bash', ['-euo', 'pipefail', '-c', script], {
      env: {
        PATH: `${directory}:${process.env.PATH ?? ''}`,
        GH_TOKEN: 'token',
        GH_REPO: 'owner/repo',
        GITHUB_SERVER_URL: 'https://github.com',
      },
      encoding: 'utf8',
    });
    let calls: string[] = [];
    try {
      calls = readFileSync(log, 'utf8').trim().split('\n');
    } catch {
      calls = [];
    }
    return { ...result, calls };
  };

  it('opens a sync pull request when main has commits dev lacks', () => {
    const result = run({ compare: '3', openPulls: '' });
    expect(result.status, result.stderr).toBe(0);
    const create = result.calls.find((call) => call.includes('--method POST'));
    expect(create).toContain('repos/owner/repo/pulls');
    expect(create).toContain('head=main');
    expect(create).toContain('base=dev');
    expect(create).toContain('title=Sync main into dev');
  });

  it('leaves an open sync pull request to update itself instead of opening another', () => {
    const result = run({ compare: '2', openPulls: '17' });
    expect(result.status, result.stderr).toBe(0);
    expect(result.calls.some((call) => call.includes('--method POST'))).toBe(false);
    expect(result.stdout).toContain('#17');
  });

  it('does nothing when dev already contains main', () => {
    const result = run({ compare: '0', openPulls: '' });
    expect(result.status, result.stderr).toBe(0);
    expect(result.calls.some((call) => call.includes('pulls'))).toBe(false);
    expect(result.stdout).toContain('dev already contains main');
  });

  it('fails when GitHub cannot compare the branches', () => {
    const result = run({ compare: '', compareStatus: 1, openPulls: '' });
    expect(result.status).not.toBe(0);
    expect(result.calls.some((call) => call.includes('--method POST'))).toBe(false);
  });
});
