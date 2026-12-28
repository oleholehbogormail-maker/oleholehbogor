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
10. Gunakan [to-do SEO 30 hari](./docs/to-do-seo-30-hari.md) sebagai panduan rutin untuk meningkatkan konten dan mengevaluasi trafik organik

## Akses dashboard

Dashboard dilindungi Worker dan PIN numerik 6 digit. Untuk aktivasi pertama, jalankan `npx wrangler login`, deploy dengan `npm run deploy`, lalu jalankan `npx wrangler secret put DASHBOARD_PIN` dan masukkan PIN saat diminta. Dashboard menampilkan 503 sampai secret disetel. Untuk mengganti PIN, jalankan lagi perintah `secret put`; Wrangler akan memperbarui Worker. Jangan simpan PIN di repositori atau bagikan lewat chat. Kunci perangkat mengikuti cookie browser: login dari browser lain memindahkan akses ke browser tersebut dan mencabut sesi sebelumnya. Setelah lima PIN salah, login dikunci selama 15 menit. Untuk pengujian lokal, isi `DASHBOARD_PIN` di `.dev.vars` dengan PIN uji 6 digit, lalu hapus setelah selesai; file ini diabaikan Git.

Butuh Node.js 22.23.4 atau lebih baru (versi LTS terbaru disarankan).
