import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';

// Draft hanya tampil saat "npm run dev", tidak ikut terbit.
const terbit = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
export const semuaProduk = () => getCollection('produk', terbit);
export const semuaArtikel = () => getCollection('blog', terbit);

const gambarProdukFiles = import.meta.glob<ImageMetadata>('./assets/images/*.png', {
  eager: true,
  import: 'default',
});

export const gambarProduk = (path: string): ImageMetadata => {
  const filename = path.split('/').pop();
  if (!filename) throw new Error(`Invalid product image path: ${path}`);

  const image = gambarProdukFiles[`./assets/images/${filename}`];
  if (!image) throw new Error(`Product image asset not found: ${path}`);
  return image;
};

export const formatHarga = (harga: number) =>
  `Rp${(Math.round(harga / 1_000) * 1_000).toLocaleString('id-ID')}`;

export const brandSlug = (brand: string) =>
  brand.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
