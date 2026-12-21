# Through the four

Situs anniversary.

## Jalankan

Dari folder repo:

```bash
npm install
npm run dev -- --hostname 127.0.0.1 --port 8765
```

Lalu buka `http://127.0.0.1:8765`.

Tombol **mulai** harus diketuk dulu, supaya animasi dan suara bisa jalan setelah gestur.

## Musik

Lagu ada di `content/audio/coming-up-roses.mp3`. Setelah tombol buka, lagu itu diputar pelan sebagai latar, volume 0.22, dan tombol mute tetap ada.

Kalau file itu tidak ada, situs juga membaca `audio/theres-only-me-and-you.mp3`, beserta `.m4a` atau `.ogg` dengan nama yang sama. Tanpa file lagu, situs tetap diam.

Jangan unduh lagu lewat situs ini. Taruh file yang sudah ada, lalu reload.

## Foto

- Favorit: `content/photos/valen-birthday.jpg`
- Sisanya hasil HEIC yang sudah di-dedup, plus preview chat yang scenenya belum ada di HEIC.

Foto, lagu, dan surat ada di folder `content/`, bukan di `public/`.

## Jawaban

Tiga pilihan di akhir disimpan di situs. Tidak ada kiriman WhatsApp.

Setelah Valen memilih, situs menampilkan konfirmasi pelan. Jawaban yang tersimpan bisa dibuka di `/for-vian`. Halaman itu tidak ditautkan dari situs utama.
