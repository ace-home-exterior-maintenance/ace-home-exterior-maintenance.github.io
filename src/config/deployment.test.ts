import { expect, test } from 'vitest';

import { resolveDeployment } from './deployment.ts';

test('builds as production when no deployment is named', () => {
  expect(resolveDeployment(undefined)).toEqual({ name: 'production', indexable: true, cms: true });
  expect(resolveDeployment('')).toEqual({ name: 'production', indexable: true, cms: true });
  expect(resolveDeployment('production')).toEqual({ name: 'production', indexable: true, cms: true });
});

test('a dev deployment is not indexable and has no CMS', () => {
  expect(resolveDeployment('dev')).toEqual({ name: 'dev', indexable: false, cms: false });
});

test('rejects an unknown deployment name', () => {
  expect(() => resolveDeployment('staging')).toThrow(/DEPLOYMENT must be unset, "production" or "dev"/);
});
