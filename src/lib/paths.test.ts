import { describe, expect, it } from 'vitest';

import { resolveSiteHref } from './paths';

describe('resolveSiteHref', () => {
  it('keeps root-relative URLs unchanged for root deployments', () => {
    expect(resolveSiteHref('/services/', '/')).toBe('/services/');
  });

  it('prefixes root-relative URLs for project deployments', () => {
    expect(resolveSiteHref('/services/', '/forge/')).toBe('/forge/services/');
    expect(resolveSiteHref('/services/', 'forge')).toBe('/forge/services/');
  });

  it('mounts logical routes even when their name matches the deployment base', () => {
    expect(resolveSiteHref('/services/post/', '/services/')).toBe('/services/services/post/');
    expect(resolveSiteHref('/services/?q=x#details', '/services/')).toBe('/services/services/?q=x#details');
    expect(resolveSiteHref('/', '/preview/')).toBe('/preview/');
  });

  it.each(['https://example.com', '//cdn.example.com/file.svg', '#content', 'mailto:hello@example.com'])(
    'keeps non-local URL %s unchanged',
    (href) => {
      expect(resolveSiteHref(href, '/forge/')).toBe(href);
    },
  );
});
