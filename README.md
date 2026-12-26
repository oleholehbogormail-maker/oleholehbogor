# oleholehbogor.com

1. `npm install`
2. `npm run dev` (draft contoh ikut tampil)
3. Tambah produk di `src/content/produk/`, artikel di `src/content/blog/` (salin file contoh, ubah `draft: false`; produk dengan `detail: true` memiliki halaman detail)
4. Jalankan `npx wrangler login`, lalu validasi deploy dengan `npm run deploy -- --dry-run`
5. Jika validasi berhasil, jalankan `npm run deploy`
6. Pastikan domain `oleholehbogor.com` terhubung ke Worker di dashboard Cloudflare
7. Di Google Search Console, tambahkan properti Domain `oleholehbogor.com`
8. Verifikasi kepemilikan dengan record TXT yang diberikan Google di penyedia DNS domain, lalu klik Verify di Search Console
9. Di menu Sitemaps Search Console, kirim `https://oleholehbogor.com/sitemap-index.xml` (`/sitemap.xml` tetap diarahkan ke sitemap ini)

Butuh Node.js 22.23.4 atau lebih baru (versi LTS terbaru disarankan).
