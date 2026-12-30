# Varyant Atölyesi

Tekstil desenlerini renklendirme ve varyant arşivi programı. Tarayıcıda çalışır, desenler bu depoya veya internete yüklenmez.

- `index.html`: program
- `panel/`: yönetici paneli. Firma ve kullanıcılar Supabase'de tutulur, yalnızca yetkili yönetici görebilir.

Buradaki `sb_publishable_` anahtarı herkese açık olmak üzere tasarlanmıştır, tek başına yetki vermez.

Chrome veya Edge ile açılmalıdır. Tüm hakları saklıdır.

- `desktop/`: Windows masaüstü sürümü. Programın kendisi yine kökteki `index.html`'dir. `desktop/package.json` içindeki sürüm artırılınca GitHub kurulum dosyasını yapar, Windows'ta kurup dener ve yayınlar. Kurulu programlar yeni sürümü kendileri alır.

- Mac sürümü aynı kaynaktan yapılır (`npm run dist:mac`, tek dosyada Apple çipli ve Intel Mac). GitHub iki tür Mac'te kurup dener, geçerse aynı sürüme ekler. Apple sertifikası olmadığı için ilk açılışta Mac izin ister ve güncelleme kendiliğinden kurulmaz: program yeni sürümü haber verir, kurulum dosyasını indirir. Paket içindeki ad bilerek Türkçe harfsizdir (`Varyant Atolyesi`), yoksa program Mac'te açılırken kapanıyor. Görünen ad `desktop/kaynak/mac/` içindeki dosyalardan gelir.

`jxl/`: kayıpsız JPEG XL sıkıştırma. ImageMagick (magick-wasm 0.0.47) kullanılır, lisansı aynı klasördedir. Her parça kaydedilmeden önce geri açılıp karşılaştırılır.

`giydir/foto.js`: fotoğraf manken. Beyaz kıyafetli fotoğrafta kumaş seçilir, desen verilen cm ölçüsüne göre kumaşın gölgesi ve kıvrımıyla basılır. Hesap tarayıcıda yapılır, fotoğraf yalnız bu bilgisayarda (IndexedDB `va-foto`) saklanır.

`giydir/hazir.json`: programla gelen yedi hazır manken. Her biri için `hm-<ad>.jpg` fotoğraf, `hm-<ad>-k.jpg` küçük resim, `hm-<ad>.png` kumaş seçimi (parça numarası × 40; ölçüsü fotoğrafın uzun kenarı 1700 piksele inmiş halidir). Fotoğraflar yapay zekâ ile üretildi.

Desen sekmeleri: etkin desenin durumu `index.html` içindeki genel değişkenlerde durur, öteki sekmelerinki `sakla()` ile kenara alınır ve `geri()` ile yüklenir. Desene ait yeni bir değişken eklenirse bu iki listeye de yazılmalıdır, `S` içindekiler kendiliğinden taşınır. Etkin desen hep `#view`, yandaki desen `#view2` içindedir.

Dizilim: `diz` etkin desenin satır x sütun seçimidir. Orijinal ve varyantlar aynı tuvale göz göz çizilir (`gor`), `#dz` katmanı yalnız çizgi, ad ve renk kutularını taşır. `V` tek gözün ölçüsüne göredir ve bütün gözlerde ortaktır. Bir varyantın görüntüsünü değiştiren yeni bir alan eklenirse `dzK` anahtarına da yazılmalıdır, yoksa gözde eski resim kalır.
