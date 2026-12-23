import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const produk = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produk' }),
  schema: z.object({
    nama: z.string(),
    brand: z.string().trim().min(1),
    deskripsi: z.string().max(160),
    kategori: z.enum(['kue-dan-roti', 'camilan', 'minuman', 'tahan-lama']),
    harga: z.number().positive().optional(),
    dayaTahan: z.string(),
    izinEdar: z.string().optional(),
    linkShopee: z.url(),
    namaToko: z.string().optional(),
    gambar: z.string().optional(),
    detail: z.boolean().default(false),
    diperbarui: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    judul: z.string(),
    deskripsi: z.string().max(160),
    tanggal: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { produk, blog };
