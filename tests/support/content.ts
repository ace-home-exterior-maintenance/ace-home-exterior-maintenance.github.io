import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { parseFrontmatter } from 'astro/markdown';

/** Reads a Markdown content file's frontmatter, for comparing the page with its content. */
export const readContentEntry = <Data = Record<string, unknown>>(path: string) =>
  parseFrontmatter(readFileSync(resolve(path), 'utf8')).frontmatter as Data;

/** Reads every entry of a folder collection, such as `src/content/areas`. */
export const readContentFolder = <Data = Record<string, unknown>>(folder: string) =>
  readdirSync(resolve(folder))
    .filter((file) => file.endsWith('.md'))
    .map((file) => readContentEntry<Data>(`${folder}/${file}`));
