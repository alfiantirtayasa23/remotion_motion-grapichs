# Naskah Voice Over — Promo Arca Genk Website (18 detik)

Gaya bicara: ramah, semangat, tempo sedang (±2,3 kata/detik). Jeda singkat di setiap baris.

| Waktu | Scene | Naskah |
| --- | --- | --- |
| 0:00 – 0:03,4 | Hook, angka 24 JAM | **Punya usaha?** Tokomu bisa buka dua puluh empat jam. |
| 0:03,6 – 0:05,4 | Dashboard pesanan | Pesanan masuk, tanpa libur. |
| 0:05,6 – 0:08 | "di Google" | Pelanggan mencarimu di Google setiap hari. |
| 0:08,2 – 0:11 | Kartu website, klik Publish | Bersama **Arca Genk**, website kamu langsung siap online. |
| 0:11,2 – 0:14,4 | Kartu layanan | Company profile, toko online, landing page, sampai website sekolah. |
| 0:14,6 – 0:17,6 | Poster + CTA | **Gratis konsultasi!** Pesan sekarang lewat WhatsApp. |

## Cara memasang rekaman

1. Rekam satu file utuh (mulai bicara ±0,3 detik setelah rekaman dimulai), simpan sebagai
   `public/audio/voiceover.mp3` (wav/m4a juga bisa).
2. Di Studio (`npm run dev`) pilih `ArcaGenkCinematic`, isi prop `voiceover` dengan `audio/voiceover.mp3`.
   Atau langsung saat render:

```bash
npx remotion render ArcaGenkCinematicStory out/promo-vo.mp4 --props='{"voiceover":"audio/voiceover.mp3"}'
```

3. Musik latar opsional: taruh di `public/audio/music.mp3` dan isi prop `music`.
   Volume musik otomatis mengecil saat ada suara.
4. Kalau timing bicaramu beda, ubah `from`/`to` (detik) di prop `captions` agar teks ikut pas.

Caption menyala default di versi 9:16. Di versi 4:5 dimatikan karena menutupi nomor WA di poster.

## Status

Voice over ElevenLabs sudah terpasang di `public/audio/voiceover.mp3` (18,5 detik). Caption sudah
disinkronkan dengan jeda bicara yang terdeteksi. Video diperpanjang jadi 20 detik.

## Sound effect

SFX sintetis (dibuat sendiri, bebas lisensi) ada di `public/sfx/`, dibuat ulang dengan:

```bash
python3 scripts/generate_sfx.py
```

Penempatan tiap efek (frame @30fps) ada di `src/ArcaGenk/cinematic/Sfx.tsx`.
Volume keseluruhan diatur lewat prop `sfxVolume` (0 = mati).

## Musik latar

Musik orisinal (lo-fi jazz elegan, 96 BPM, 8 birama = 20 detik) di `public/audio/music.wav`,
dibuat ulang dengan:

```bash
python3 scripts/generate_music.py
```

Prop terkait: `musicVolume` (default 0.4) dan `duckLevel` (default 0.4 — volume relatif musik
saat voice over bicara; turun/naik halus). Kosongkan `music` untuk mematikan musik.
