# Varyant Atölyesi

Tekstil desenlerini renklendirme ve varyant arşivi programı. Tarayıcıda çalışır, desenler bu depoya veya internete yüklenmez.

- `index.html`: program
- `panel/`: yönetici paneli. Firma ve kullanıcılar Supabase'de tutulur, yalnızca yetkili yönetici görebilir.

Buradaki `sb_publishable_` anahtarı herkese açık olmak üzere tasarlanmıştır, tek başına yetki vermez.

Chrome veya Edge ile açılmalıdır. Tüm hakları saklıdır.

- `desktop/`: Windows masaüstü sürümü. Programın kendisi yine kökteki `index.html`'dir. `desktop/package.json` içindeki sürüm artırılınca GitHub kurulum dosyasını yapar, Windows'ta kurup dener ve yayınlar. Kurulu programlar yeni sürümü kendileri alır.

`jxl/`: kayıpsız JPEG XL sıkıştırma. ImageMagick (magick-wasm 0.0.47) kullanılır, lisansı aynı klasördedir. Her parça kaydedilmeden önce geri açılıp karşılaştırılır.

`giydir/foto.js`: fotoğraf manken. Beyaz kıyafetli fotoğrafta kumaş seçilir, desen verilen cm ölçüsüne göre kumaşın gölgesi ve kıvrımıyla basılır. Hesap tarayıcıda yapılır, fotoğraf yalnız bu bilgisayarda (IndexedDB `va-foto`) saklanır.
