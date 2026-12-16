import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { AstroIntegration } from 'astro';
import { expect, test, vi } from 'vitest';

import sveltiaCms from './index';

type ConfigSetup = NonNullable<AstroIntegration['hooks']['astro:config:setup']>;

test('adds the content manager at /admin', async () => {
  const injectRoute = vi.fn();
  const setup = sveltiaCms().hooks['astro:config:setup'] as ConfigSetup;
  await setup({ injectRoute } as unknown as Parameters<ConfigSetup>[0]);

  expect(injectRoute).toHaveBeenCalledTimes(1);
  const [{ pattern, entrypoint, prerender }] = injectRoute.mock.calls[0];
  expect({ pattern, prerender }).toEqual({ pattern: '/admin', prerender: true });
  expect(existsSync(fileURLToPath(entrypoint))).toBe(true);
});
