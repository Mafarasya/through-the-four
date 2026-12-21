# Through the four

Situs anniversary.

## Jalankan

Dari folder repo:

```bash
npm install
SITE_PASSWORD=... ANSWERS_PASSWORD=... npm run dev -- --hostname 127.0.0.1 --port 8765
```

Lalu buka `http://127.0.0.1:8765`.

Kedua kata sandi dibaca dari environment variable `SITE_PASSWORD` dan `ANSWERS_PASSWORD`. Jangan menaruh nilainya di repo, di `public/`, atau di kode yang dikirim ke browser.

Tombol **mulai** harus diketuk dulu, supaya animasi dan suara bisa jalan setelah gestur.

## Musik

Lagu ada di `content/audio/coming-up-roses.mp3`, dan hanya dilayani setelah kata sandi situs benar. Setelah tombol buka, lagu itu diputar pelan sebagai latar, volume 0.22, dan tombol mute tetap ada.

Kalau file itu tidak ada, situs juga membaca `audio/theres-only-me-and-you.mp3`, beserta `.m4a` atau `.ogg` dengan nama yang sama. Tanpa file lagu, situs tetap diam.

Jangan unduh lagu lewat situs ini. Taruh file yang sudah ada, lalu reload.

## Foto

- Favorit: `content/photos/valen-birthday.jpg`
- Sisanya hasil HEIC yang sudah di-dedup, plus preview chat yang scenenya belum ada di HEIC.

Foto dan surat ada di folder `content/`, bukan di `public/`. Server baru mengirimnya setelah kata sandi situs dicek.

## Jawaban

Tiga pilihan di akhir disimpan di situs. Tidak ada kiriman WhatsApp.

Setelah Valen memilih, situs menampilkan konfirmasi pelan. Jawaban yang tersimpan hanya bisa dibuka di `/for-vian`, setelah kata sandi situs dan kata sandi halaman jawaban. Halaman itu tidak ditautkan dari situs utama.
