import type { APIRoute } from 'astro';
import { brandSlug, semuaArtikel, semuaProduk } from '../data';

const escapeXml = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Astro site must be configured to generate the sitemap.');

  const [products, articles] = await Promise.all([semuaProduk(), semuaArtikel()]);
  const paths = [
    '/',
    '/blog/',
    '/syarat-ketentuan/',
    ...new Set(products.map((product) => `/kategori/${product.data.kategori}/`)),
    ...new Set(products.map((product) => `/brand/${brandSlug(product.data.brand)}/`)),
    ...products.filter((product) => product.data.detail).map((product) => `/produk/${product.id}/`),
    ...articles.map((article) => `/blog/${article.id}/`),
  ];
  const urls = [...new Set(paths)].map((path) => new URL(path, site).href).sort();
  const entries = urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
