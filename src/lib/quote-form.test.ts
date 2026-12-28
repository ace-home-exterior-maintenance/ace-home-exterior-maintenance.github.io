import { describe, expect, it } from 'vitest';

import { quoteFormMode } from '../config/quote-form';
import { buildQuoteMailto, collectQuoteRequest, quoteFields, quoteServiceOptions } from './quote-form';

describe('quote form mode setting', () => {
  it('is the fallback mode until the Pages Function backend exists', () => {
    expect(quoteFormMode).toBe('fallback');
  });
});

describe('quote service options', () => {
  const labels = { planOption: '{plan} mowing', otherOption: 'Something else' };

  it('lists plans first, then quotable services in order, then "Something else"', () => {
    const options = quoteServiceOptions(
      [
        { name: 'Biweekly', service: 'biweekly-mowing', order: 2 },
        { name: 'Weekly', service: 'weekly-mowing', order: 1 },
      ],
      [
        { order: 4, quoteService: { value: 'leaf-removal', label: 'Leaf removal' } },
        { order: 1 },
        { order: 2, quoteService: { value: 'turf-care', label: 'Turf care program' } },
      ],
      labels,
    );

    expect(options).toEqual([
      { value: 'weekly-mowing', label: 'Weekly mowing' },
      { value: 'biweekly-mowing', label: 'Biweekly mowing' },
      { value: 'turf-care', label: 'Turf care program' },
      { value: 'leaf-removal', label: 'Leaf removal' },
      { value: 'something-else', label: 'Something else' },
    ]);
  });

  it('labels plan options and the catch-all option from section copy', () => {
    const options = quoteServiceOptions([{ name: 'Weekly', service: 'weekly-mowing', order: 1 }], [], {
      planOption: '{plan} plan',
      otherOption: 'Other',
    });

    expect(options.map((option) => option.label)).toEqual(['Weekly plan', 'Other']);
  });

  it('rejects two options with the same value', () => {
    expect(() =>
      quoteServiceOptions(
        [{ name: 'Weekly', service: 'turf-care', order: 1 }],
        [{ order: 1, quoteService: { value: 'turf-care', label: 'Turf care program' } }],
        labels,
      ),
    ).toThrow('turf-care');
  });
});

describe('quote fields', () => {
  it('lists the form fields in order with unique names', () => {
    const names = quoteFields.map((field) => field.name);
    expect(names).toEqual(['name', 'phone', 'email', 'address', 'service', 'message']);
  });

  it('checks every required field on submit', () => {
    for (const field of quoteFields.filter((candidate) => candidate.required)) {
      expect(field).toHaveProperty('checked', true);
    }
  });

  it('collects a trimmed request with one value per field', () => {
    const request = collectQuoteRequest((field) => `  ${field.name} value \n`);

    expect(request).toEqual({
      name: 'name value',
      phone: 'phone value',
      email: 'email value',
      address: 'address value',
      service: 'service value',
      message: 'message value',
    });
  });
});

describe('fallback mailto link', () => {
  it('addresses the business with an encoded subject and a body listing every field', () => {
    const href = buildQuoteMailto('hello@example.com', {
      name: 'Pat Lee & Co',
      phone: '770-555-0100',
      email: 'pat@example.com',
      address: '1 Main St, Roswell',
      service: 'Turf care program',
      message: 'Gate code #12?\nThanks',
    });

    expect(href).toBe(
      'mailto:hello@example.com?subject=Proposal%20request%3A%20Turf%20care%20program&body=' +
        'Name%3A%20Pat%20Lee%20%26%20Co%0D%0A' +
        'Phone%3A%20770-555-0100%0D%0A' +
        'Email%3A%20pat%40example.com%0D%0A' +
        'Street%20address%3A%201%20Main%20St%2C%20Roswell%0D%0A' +
        'Services%3A%20Turf%20care%20program%0D%0A' +
        'Message%3A%20Gate%20code%20%2312%3F%0D%0AThanks',
    );
  });

  it('leaves the services out of the subject when none were ticked', () => {
    const href = buildQuoteMailto('hello@example.com', {
      name: 'Pat',
      phone: '770-555-0100',
      email: '',
      address: '1 Main St',
      service: '',
      message: '',
    });

    expect(href).toMatch(/^mailto:hello@example\.com\?subject=Proposal%20request&body=/u);
    expect(decodeURIComponent(href)).toContain('Services: \r\n');
  });
});
