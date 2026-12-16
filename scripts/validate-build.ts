import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { deployment as buildDeployment, resolveDeployment, type Deployment } from '../src/config/deployment.ts';

const requiredOutputPaths = [
  '404.html',
  'admin/formatter/index.js',
  'admin/formatter/policy.json',
  'admin/index.html',
  'apple-touch-icon.png',
  'favicon-32x32.png',
  'icon-192.png',
  'icon-512.png',
  'index.html',
  'robots.txt',
  'site.webmanifest',
  'sitemap-index.xml',
  'social-card.png',
] as const;

const isCmsPath = (path: string) => path.startsWith('admin/');
const isSitemapPath = (path: string) => /^sitemap[^/]*\.xml$/u.test(path);

const forbiddenOutputPatterns = [/__FORGE_[A-Z0-9_]+__/u, /FORGE_[A-Z0-9_]+_PLACEHOLDER/u] as const;

/** A build that search engines must not index: no sitemap, and every page and robots.txt say so. */
const unindexableRules = {
  checkPage: (content: string) => {
    if (!/<meta name="robots" content="noindex, nofollow">/u.test(content)) return 'is missing noindex, nofollow';
    if (/<link rel="sitemap"/u.test(content)) return 'links to a sitemap';
    if (/application\/ld\+json/u.test(content)) return 'contains JSON-LD';
    return undefined;
  },
  checkRobots: (content: string) => {
    if (!/^Disallow: \/$/mu.test(content)) return 'must disallow everything';
    if (/sitemap/iu.test(content)) return 'must not reference a sitemap';
    return undefined;
  },
};

/** The public pages ship no script files, so a build without the CMS must contain none. */
const isScriptFilePath = (path: string) => /\.(?:m?js|wasm)$/u.test(path);

const listFiles = async (directory: string, root = directory): Promise<string[]> => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(path, root)));
    if (entry.isFile()) files.push(relative(root, path).split(sep).join('/'));
  }

  return files;
};

const requiredPathsFor = (deployment: Deployment) =>
  requiredOutputPaths.filter(
    (path) => (deployment.cms || !isCmsPath(path)) && (deployment.indexable || !isSitemapPath(path)),
  );

export const validateBuild = async (outputDirectory: string, deployment: Deployment = resolveDeployment(undefined)) => {
  const output = resolve(outputDirectory);
  if (!(await stat(output).catch(() => undefined))?.isDirectory()) {
    throw new Error(`Build output directory does not exist: ${output}`);
  }

  const files = await listFiles(output);
  const missingPaths = requiredPathsFor(deployment).filter((path) => !files.includes(path));
  if (missingPaths.length > 0) {
    throw new Error(`Build output is missing required paths:\n${missingPaths.join('\n')}`);
  }

  const sitemapPaths = deployment.indexable ? [] : files.filter(isSitemapPath);
  if (sitemapPaths.length > 0) {
    throw new Error(`A ${deployment.name} build must not publish a sitemap:\n${sitemapPaths.join('\n')}`);
  }
  const cmsPaths = deployment.cms ? [] : files.filter((path) => isCmsPath(path) || isScriptFilePath(path));
  if (cmsPaths.length > 0) {
    throw new Error(
      `A ${deployment.name} build must not contain the content manager or its assets:\n${cmsPaths.join('\n')}`,
    );
  }

  for (const path of files) {
    const content = await readFile(join(output, path), 'utf8').catch(() => undefined);
    if (content === undefined || content.includes('\0')) continue;

    for (const pattern of forbiddenOutputPatterns) {
      const match = content.match(pattern);
      if (match) throw new Error(`Build output contains forbidden text in ${path}: ${match[0]}`);
    }

    if (deployment.indexable) continue;
    const problem = path.endsWith('.html')
      ? unindexableRules.checkPage(content)
      : path === 'robots.txt'
        ? unindexableRules.checkRobots(content)
        : undefined;
    if (problem) throw new Error(`A ${deployment.name} build's ${path} ${problem}.`);
  }
};

const isEntryPoint = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  const projectDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  await validateBuild(join(projectDirectory, 'dist'), buildDeployment);
  console.log(
    `Validated the ${buildDeployment.name} build: ${requiredPathsFor(buildDeployment).length} required outputs and scanned generated text.`,
  );
}
