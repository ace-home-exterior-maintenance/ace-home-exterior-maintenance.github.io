import { readFileSync } from 'node:fs';

import { expect, test } from 'vitest';

import { contentModels } from './registry';

// docs/editing-content.md names each collection and file by its content manager label.
const guide = readFileSync(new URL('../../../docs/editing-content.md', import.meta.url), 'utf8');

const labels = contentModels.flatMap((model) => {
  if ('folder' in model) return [{ label: `**${model.label}**, one entry per`, path: `${model.folder}/` }];
  const files = 'files' in model ? model.files : [model.file];
  return files.map((file) => ({ label: `**${model.label}**, then **${file.label}**`, path: file.path }));
});

test.each(labels)('the editing guide shows where to edit $path', ({ label, path }) => {
  expect(guide).toContain(label);
  expect(guide).toContain(path);
});
