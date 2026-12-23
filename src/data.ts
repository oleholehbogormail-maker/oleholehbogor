import { getCollection } from 'astro:content';

// Draft hanya tampil saat "npm run dev", tidak ikut terbit.
const terbit = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
export const semuaProduk = () => getCollection('produk', terbit);
export const semuaArtikel = () => getCollection('blog', terbit);

export const formatHarga = (harga: number) =>
  `Rp${(Math.round(harga / 1_000) * 1_000).toLocaleString('id-ID')}`;

export const brandSlug = (brand: string) =>
  brand.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
