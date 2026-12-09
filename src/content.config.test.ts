import { describe, expect, it } from 'vitest';

import { collections } from './content.config';
import plans from './content/plans.json';
import processSteps from './content/process-steps.json';
import { parsePlans, parseProcessSteps } from './lib/content/plans';

describe('content collections', () => {
  it('registers the plans and process steps collections', () => {
    expect(Object.keys(collections)).toEqual(expect.arrayContaining(['plans', 'processSteps']));
  });

  it('ships plans whose quote-form services match the form options', () => {
    expect(parsePlans(plans).map((plan) => plan.service)).toEqual(['weekly-mowing', 'biweekly-mowing']);
  });

  it('ships three process steps in order', () => {
    expect(parseProcessSteps(processSteps).map((step) => step.title)).toEqual([
      'Free walk-through',
      'Written proposal',
      'One flat bill',
    ]);
  });
});
