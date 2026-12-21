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

## Masuk

Situs meminta kata sandi dulu. Sandinya dibaca dari environment variable `ADMIN_PASSWORD`, bukan ditulis di halaman. Foto, lagu, surat, dan file situsnya baru dikirim setelah kata sandi itu cocok.

## Jawaban

Tiga pilihan di akhir tidak disimpan di situs. Setelah dipilih, situs membuka WhatsApp ke 6282245671942 dengan jawabannya sudah terisi. Link **kirim lewat WhatsApp** tetap ada kalau chatnya belum terbuka.
