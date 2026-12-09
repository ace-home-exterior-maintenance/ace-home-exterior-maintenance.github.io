import { z } from 'astro/zod';

/** Required text: trimmed and not blank. */
export const text = z.string().trim().min(1);

/** A lowercase, URL-safe slug such as `turf-care`, used for quote form values. */
export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'Use a lowercase slug, for example turf-care.');

/** True when no value appears twice. */
export const isUnique = (values: readonly unknown[]) => new Set(values).size === values.length;
