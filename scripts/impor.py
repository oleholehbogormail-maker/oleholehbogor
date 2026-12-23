# Pakai: python3 scripts/impor.py file.csv  (hasil selalu draft; file yang sudah ada tidak ditimpa)
import csv, sys, re, json, datetime, pathlib
# ID: (slug, deskripsi, kategori, halaman_detail)
PILIH = {
 '5427734641': ('lapis-sangkuriang-original','Lapis Bogor Sangkuriang Original, kemasan reguler 500 g.','kue-dan-roti',True),
 '22420022574': ('lapis-talas-haturnuhun','Lapis talas Bogor merek Haturnuhun.','kue-dan-roti',True),
 '24475910161': ('lapis-talas-keju-golden-france','Lapis talas keju Golden France, 470 g.','kue-dan-roti',True),
 '25958036756': ('paket-triple-d','Paket isi tiga: Original, Brownies, dan Full Talas.','kue-dan-roti',True),
 '27456679133': ('rengginang-dores','Rengginang Dores Snacks, isi 30 keping.','camilan',True),
 '4627750900': ('lapis-sangkuriang-full-talas','Lapis Sangkuriang Full Talas, 550 g.','kue-dan-roti',False),
 '3227923730': ('lapis-sangkuriang-brownies','Lapis Sangkuriang Brownies, 550 g.','kue-dan-roti',False),
 '7627729902': ('lapis-sangkuriang-chocovila-oreo','Lapis Sangkuriang Chocovila Oreo, 500 g.','kue-dan-roti',False),
 '6042103909': ('lapis-sangkuriang-blackforest-mini','Lapis Sangkuriang Blackforest ukuran mini, 250 g.','kue-dan-roti',False),
 '25461311556': ('lapis-sangkuriang-ketan-wangi','Lapis Sangkuriang Ketan Wangi, 500 g.','kue-dan-roti',False),
 '25657996223': ('paket-double-a','Paket isi dua: Original dan Blackforest.','kue-dan-roti',False),
 '25327251192': ('donat-kukus-bubblegum','Donat kukus rasa bubblegum, isi 8.','kue-dan-roti',False),
}
out = pathlib.Path('src/content/produk'); n = 0
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')):
    if r['ID Produk'] not in PILIH: continue
    slug, desk, kat, detail = PILIH[r['ID Produk']]
    f = out / f'{slug}.md'
    if f.exists(): continue
    harga = int(float(r['Harga'].replace('RB','').replace(',','.'))*1000)
    f.write_text(f"""---
nama: {json.dumps(slug.replace('-',' ').title())}
deskripsi: {json.dumps(desk)}
kategori: {kat}
harga: {harga}
dayaTahan: "Belum dicek, lihat label kemasan"
namaToko: {json.dumps(' '.join(r['Nama Toko'].split()))}
linkShopee: {r['Link Komisi Ekstra']}
diperbarui: {datetime.date.today()}
detail: {str(detail).lower()}
draft: true
---
"""); n += 1
print(n, 'file dibuat')
