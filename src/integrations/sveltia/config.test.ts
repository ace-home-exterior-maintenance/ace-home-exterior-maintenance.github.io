import { expect, test } from 'vitest';

import { contentModels } from '../../config/content-models/registry.ts';
import { site } from '../../config/site.ts';
import { createSveltiaConfig } from './config.ts';

const config = createSveltiaConfig('Ace Content Manager');

const fieldNames = (fields: readonly { name: string }[]) => fields.map(({ name }) => name);

test('derives one CMS collection per content model, with fields in model order', () => {
  expect(config.collections.map(({ name }) => name)).toEqual([
    'business',
    'sections',
    'services',
    'plans',
    'process-steps',
    'areas',
  ]);
  for (const model of contentModels) {
    const collection = config.collections.find(({ name }) => name === model.name);
    if ('folder' in model) {
      expect(collection && 'folder' in collection && fieldNames(collection.fields)).toEqual(Object.keys(model.fields));
    } else {
      const files: readonly { name: string; path: string; fields: object }[] =
        'files' in model ? model.files : [{ ...model.file, fields: model.fields }];
      expect(collection && 'files' in collection && collection.files.map(({ name }) => name)).toEqual(
        files.map(({ name }) => name),
      );
      for (const file of files) {
        const cmsFile = collection && 'files' in collection && collection.files.find(({ name }) => name === file.name);
        expect(cmsFile && { file: cmsFile.file, fields: fieldNames(cmsFile.fields) }).toEqual({
          file: file.path,
          fields: Object.keys(file.fields),
        });
      }
    }
  }
});

test('stops editors creating or deleting the business details and page sections', () => {
  for (const name of ['business', 'sections']) {
    expect(config.collections.find((collection) => collection.name === name)).toMatchObject({
      create: false,
      delete: false,
    });
  }
});

test('saves every edit through a pull request on the site repository, signing in with a token', () => {
  expect(config.publish_mode).toBe('editorial_workflow');
  expect(config.backend).toMatchObject({
    name: 'github',
    repo: site.repository,
    branch: 'main',
    auth_methods: ['token'],
    commit_messages: { update: 'content({{collection}}): update {{slug}}' },
  });
  expect('token' in config.backend).toBe(false);
});

test('names the content manager and serializes the configuration', () => {
  expect(config.app_title).toBe('Ace Content Manager');
  expect(config.load_config_file).toBe(false);
  expect(JSON.parse(JSON.stringify(config))).toEqual(config);
});

interface CmsField {
  name: string;
  fields?: CmsField[];
}

const findField = (fields: readonly CmsField[] | undefined, name: string) =>
  fields?.find((field) => field.name === name);

test('saves service photos beside the site code, where Astro resizes them, with an entry-relative path', () => {
  const services = config.collections.find(({ name }) => name === 'services');
  const photo = findField(services && 'fields' in services ? services.fields : undefined, 'image');

  expect(findField(photo?.fields, 'src')).toMatchObject({
    widget: 'image',
    required: true,
    media_folder: '../../assets/services',
    public_folder: '../../assets/services',
  });
  expect(findField(photo?.fields, 'alt')).toMatchObject({ required: true });
});
