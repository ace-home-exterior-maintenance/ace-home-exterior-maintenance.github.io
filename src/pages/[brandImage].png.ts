import type { APIRoute, GetStaticPaths } from 'astro';

import { brandImages, renderBrandImage } from '../assets/brand-images';

export const getStaticPaths = (() =>
  Object.values(brandImages).map((image) => ({
    params: { brandImage: image.path.slice(1, -'.png'.length) },
    props: { image },
  }))) satisfies GetStaticPaths;

type Props = { image: (typeof brandImages)[keyof typeof brandImages] };

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(await renderBrandImage(props.image), { headers: { 'Content-Type': 'image/png' } });
