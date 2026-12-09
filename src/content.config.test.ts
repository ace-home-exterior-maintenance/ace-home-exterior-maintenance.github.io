import { expect, test } from 'vitest';

import { collections } from './content.config';
import { serviceSchema } from './lib/content/services';

test('the services collection checks its entries with the service schema', () => {
  expect(collections.services.schema).toBe(serviceSchema);
});
