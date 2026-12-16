import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

import { defineModels, type ContentModel } from '@rm-industries/content-model';
import { createAstroSchema } from '@rm-industries/content-model/astro';
import { parseFrontmatter } from 'astro/markdown';
import { z } from 'astro/zod';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { areasModel } from './config/content-models/areas';
import { businessModel } from './config/content-models/business';
import { plansModel } from './config/content-models/plans';
import { processStepsModel } from './config/content-models/process-steps';
import { contentModels } from './config/content-models/registry';
import { sectionsModel } from './config/content-models/sections';
import { servicesModel } from './config/content-models/services';
import { collections } from './content.config';
import { defineBusiness } from './lib/content/business';
import { parsePlans, parseProcessSteps } from './lib/content/plans';
import { parseSection, sectionNames, type SectionName } from './lib/content/sections';
import { parseServices } from './lib/content/services';
import { quoteServiceOptions } from './lib/quote-form';
import { parseServiceAreas } from './lib/service-areas';

// Astro's image() imports the file and returns its metadata. Here an image is a path that becomes
// stand-in metadata; the shipped photos are checked against the real files separately.
const context = {
  image: () => z.string().transform((src) => ({ src, width: 1, height: 1, format: 'jpg' })),
} as unknown as Parameters<typeof createAstroSchema>[1];
const schemaOf = (model: Parameters<typeof createAstroSchema>[0]) => createAstroSchema(model, context);

/** Reads a Markdown content file's frontmatter, as the content loader does. */
const readEntry = (path: string) => parseFrontmatter(readFileSync(path, 'utf8')).frontmatter;
const readFolder = (folder: string) =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ id: basename(file, '.md'), path: `${folder}/${file}`, data: readEntry(`${folder}/${file}`) }));

describe('content collections', () => {
  it('registers one collection per content model', () => {
    expect(Object.keys(collections).toSorted()).toEqual(contentModels.map((model) => model.name).toSorted());
    expect(Object.keys(collections)).toEqual(
      expect.arrayContaining(['business', 'sections', 'services', 'plans', 'process-steps', 'areas']),
    );
  });

  it('stores every collection as Markdown, one file per entry or a named file', () => {
    for (const model of contentModels as readonly ContentModel[]) {
      if ('folder' in model) expect(model.extensions).toEqual(['md']);
      else for (const file of model.files ?? [model.file]) expect(file.path).toMatch(/^src\/content\/.+\.md$/u);
    }
  });
});

describe('the business model', () => {
  const business = {
    name: 'Example Lawn Co',
    phone: '770-555-0100',
    email: 'hello@example.com',
    baseCity: 'roswell',
    title: '{name}',
    description: 'Lawn care.',
  };

  it('parses a business entry', () => {
    expect(schemaOf(businessModel).parse(business)).toEqual(business);
  });

  it.each(['name', 'phone', 'email', 'baseCity', 'title', 'description'])('requires %s', (field) => {
    expect(schemaOf(businessModel).safeParse({ ...business, [field]: undefined }).success).toBe(false);
  });

  it('is one named file', () => {
    expect(businessModel.file).toEqual({
      name: 'business',
      path: 'src/content/business.md',
      label: 'Business details',
    });
  });
});

describe('the sections model', () => {
  it('has exactly one named file per landing-page section', () => {
    expect(sectionsModel.files.map((file) => file.name)).toEqual(sectionNames);
  });

  it('parses a section entry by its file name', () => {
    expect(
      schemaOf(sectionsModel).parse({ id: 'areas', data: { heading: 'Where we work', intro: 'Based here.' } }),
    ).toEqual({ heading: 'Where we work', intro: 'Based here.' });
  });

  it('rejects a section entry that is missing a field, or is not a known section', () => {
    expect(schemaOf(sectionsModel).safeParse({ id: 'areas', data: { heading: 'Where we work' } }).success).toBe(false);
    expect(schemaOf(sectionsModel).safeParse({ id: 'blog', data: {} }).success).toBe(false);
  });

  it('cannot list the same section twice', () => {
    const [first] = sectionsModel.files;
    expect(() => defineModels([{ ...sectionsModel, files: [first, first] }])).toThrow(/duplicate/u);
  });
});

describe('the folder models', () => {
  it('parses an area, a plan and a process step', () => {
    expect(schemaOf(areasModel).parse({ name: 'Roswell', state: 'GA', order: 1 })).toEqual({
      name: 'Roswell',
      state: 'GA',
      order: 1,
    });
    expect(
      schemaOf(plansModel).parse({
        name: 'Weekly',
        visitsSummary: 'About 40 visits a year.',
        inclusions: ['Mowed every week'],
        service: 'weekly-mowing',
        order: 1,
      }),
    ).toMatchObject({ name: 'Weekly' });
    expect(schemaOf(processStepsModel).parse({ title: 'Walk-through', description: 'We measure.', order: 1 })).toEqual({
      title: 'Walk-through',
      description: 'We measure.',
      order: 1,
    });
  });

  it('parses a service and defaults featured to false', () => {
    expect(
      schemaOf(servicesModel).parse({
        title: 'Leaf removal',
        summary: 'Blow to curb.',
        order: 5,
        icon: 'leaf-removal',
      }),
    ).toMatchObject({ featured: false });
  });

  it.each([
    ['an area without an order', areasModel, { name: 'Roswell', state: 'GA' }],
    ['an area with a fractional order', areasModel, { name: 'Roswell', state: 'GA', order: 1.5 }],
    ['a plan with order 0', plansModel, { name: 'W', visitsSummary: 'V', inclusions: ['I'], service: 's', order: 0 }],
    ['a step without a title', processStepsModel, { description: 'We measure.', order: 1 }],
    ['a service with an unknown icon', servicesModel, { title: 'T', summary: 'S', order: 1, icon: 'rocket' }],
  ])('rejects %s', (_label, model, entry) => {
    expect(schemaOf(model).safeParse(entry).success).toBe(false);
  });
});

describe('the shipped content', () => {
  const areas = parseServiceAreas(readFolder('src/content/areas'));
  const plans = parsePlans(readFolder('src/content/plans').map(({ id, data }) => ({ id, ...data })));
  const services = parseServices(
    readFolder('src/content/services').map(({ data }) => schemaOf(servicesModel).parse(data)),
  );

  it('passes every model and list-level check', () => {
    for (const model of [areasModel, plansModel, processStepsModel, servicesModel]) {
      for (const { data } of readFolder(model.folder)) expect(schemaOf(model).parse(data)).toBeTruthy();
    }
    expect(schemaOf(businessModel).parse(readEntry(businessModel.file.path))).toBeTruthy();
    for (const file of sectionsModel.files) {
      const data = readEntry(file.path);
      expect(schemaOf(sectionsModel).parse({ id: file.name, data })).toBeTruthy();
      expect(parseSection(file.name as SectionName, data)).toBeTruthy();
    }
    expect(parseProcessSteps(readFolder('src/content/process-steps').map(({ data }) => data))).toHaveLength(3);
  });

  it('ships service photos under src/assets, as files with no camera or location metadata', async () => {
    const photos = readFolder('src/content/services').flatMap(({ path, data }) => {
      const { image } = data as { image?: { src: string } };
      return image ? [resolve(dirname(path), image.src)] : [];
    });

    expect(photos).not.toHaveLength(0);
    for (const photo of photos) {
      expect(photo.startsWith(resolve('src/assets/'))).toBe(true);
      const { exif, xmp, iptc } = await sharp(photo).metadata();
      expect({ photo, exif, xmp, iptc }).toEqual({ photo, exif: undefined, xmp: undefined, iptc: undefined });
    }
  });

  it('is based in Roswell, GA', () => {
    const business = defineBusiness(readEntry(businessModel.file.path), areas);
    expect(business.title).toBe('Ace Home Exterior Maintenance | Lawn Care in Roswell, GA');
  });

  it('ships plans whose quote-form services match the form options', () => {
    const quote = parseSection('quote', readEntry('src/content/sections/quote.md'));
    const labels = { planOption: quote.planOptionLabel, otherOption: quote.otherOptionLabel };

    expect(plans.map((plan) => plan.service)).toEqual(['weekly-mowing', 'biweekly-mowing']);
    expect(quoteServiceOptions(plans, services, labels).map((option) => option.label)).toContain('Weekly mowing');
  });
});
