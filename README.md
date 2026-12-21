# Through the four

Situs anniversary lokal.

## Jalankan

Dari folder repo:

```bash
npm install
npm run dev -- --hostname 127.0.0.1 --port 8765
```

Lalu buka `http://127.0.0.1:8765`.

Tombol **mulai** harus diketuk dulu, supaya animasi dan suara bisa jalan setelah gestur.

## Musik

Lagu yang Vian unggah ada di `public/audio/coming-up-roses.mp3`. Setelah tombol buka, lagu itu diputar pelan sebagai latar, volume 0.22, dan tombol mute tetap ada.

Kalau file itu tidak ada, situs juga membaca `audio/theres-only-me-and-you.mp3`, beserta `.m4a` atau `.ogg` dengan nama yang sama. Tanpa file lagu, situs tetap diam.

Jangan unduh lagu lewat situs ini. Taruh file yang sudah ada, lalu reload.

## Foto

- Favorit: `public/photos/valen-birthday.jpg`
- Sisanya hasil HEIC yang sudah di-dedup, plus preview chat yang scenenya belum ada di HEIC.

## Jawaban

Tiga pilihan di akhir disimpan di situs. Tidak ada kiriman WhatsApp.

Setelah Valen memilih, situs menampilkan konfirmasi pelan. Jawaban yang tersimpan hanya bisa dibuka Vian di `/for-vian`, dan hanya saat yang masuk adalah pemilik aplikasi atau admin tim. Halaman itu tidak ditautkan dari situs utama.
