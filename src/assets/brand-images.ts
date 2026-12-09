import sharp from 'sharp';

import { siteThemes } from '../themes/site-theme';
import logoDataUrl from './ace-logo.png?inline';

interface BrandImage {
  /** Root-relative output path, before the site base is applied. */
  path: `/${string}.png`;
  width: number;
  height: number;
  /** Fraction of the canvas kept clear around the logo on each side. */
  padding: number;
  /** Fill the canvas with the page background instead of leaving it transparent. */
  opaque: boolean;
}

/**
 * Images generated from the Ace logo at build time: the favicon, the Apple
 * touch icon, the web manifest icons and the 1200x630 social sharing card.
 */
export const brandImages = {
  favicon: { path: '/favicon-32x32.png', width: 32, height: 32, padding: 0, opaque: false },
  appleTouchIcon: { path: '/apple-touch-icon.png', width: 180, height: 180, padding: 0.08, opaque: true },
  manifestIcon192: { path: '/icon-192.png', width: 192, height: 192, padding: 0.08, opaque: true },
  manifestIcon512: { path: '/icon-512.png', width: 512, height: 512, padding: 0.08, opaque: true },
  socialCard: { path: '/social-card.png', width: 1200, height: 630, padding: 0.1, opaque: true },
} as const satisfies Record<string, BrandImage>;

export const brandImageAlt = 'The Ace Home Exterior Maintenance shield logo';

const pageBackground = siteThemes[0]['--color-base-100'];
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

/** Renders the logo centered on a canvas of the image's size, enlarging it when needed. */
export const renderBrandImage = async ({
  width,
  height,
  padding,
  opaque,
}: BrandImage): Promise<Uint8Array<ArrayBuffer>> => {
  const logo = Buffer.from(logoDataUrl.slice(logoDataUrl.indexOf(',') + 1), 'base64');
  const inset = Math.round(Math.min(width, height) * padding);
  const background = opaque ? pageBackground : transparent;
  const fittedLogo = await sharp(logo)
    .resize({ width: width - inset * 2, height: height - inset * 2, fit: 'contain', background: transparent })
    .toBuffer();

  const image = await sharp({ create: { width, height, channels: 4, background } })
    .composite([{ input: fittedLogo, gravity: 'center' }])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  return new Uint8Array(image);
};
