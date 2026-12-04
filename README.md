# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

## Template Motion Graphics

Ada di `src/MotionGraphics/`, muncul di folder **MotionGraphics** pada sidebar Studio.
Semua teks & warna bisa diedit langsung dari panel props di Studio (`npm run dev`).
Nilai default ada di `src/MotionGraphics/defaults.ts`.

| Komposisi     | Isi                                                                 |
| ------------- | ------------------------------------------------------------------- |
| `TitleCard`   | Judul huruf-per-huruf dengan spring, garis aksen, ring berputar      |
| `LowerThird`  | Nama + jabatan ala broadcast, masuk & keluar otomatis               |
| `KineticText` | Tipografi kinetik kata-per-kata; durasi menyesuaikan jumlah kata    |
| `Showreel`    | Gabungan ketiganya dalam satu video                                 |

Render:

```bash
npx remotion render Showreel out/showreel.mp4
npx remotion render TitleCard out/title.mp4 --props='{"title":"HALO","subtitle":"Video pertamaku","accentColor":"#00f5d4","backgroundFrom":"#000","backgroundTo":"#222","textColor":"#fff"}'
```

Lower third transparan (untuk ditumpuk di editor video):

```bash
npx remotion render LowerThird out/lower-third.mov --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --props='{"name":"Nama Kamu","role":"Motion Designer","accentColor":"#ffd166","panelColor":"#111827","textColor":"#ffffff","showPreviewBackground":false}'
```

## Promo Arca Genk Website

Animasi dari poster "Arca Genk Website" (`src/ArcaGenk/`), 15 detik @30fps:

- `ArcaGenkPromo` — 1080×1350 (feed Instagram 4:5)
- `ArcaGenkPromoStory` — 1080×1920 (Story / Reels 9:16)

Semua teks (brand, headline, 4 layanan, CTA, nomor WA) bisa diubah dari panel props di Studio.
Font Fredoka & Nunito disimpan lokal di `public/fonts/` (lisensi OFL).

```bash
npx remotion render ArcaGenkPromo out/arcagenk-promo-4x5.mp4
npx remotion render ArcaGenkPromoStory out/arcagenk-promo-9x16.mp4
```

### Versi sinematik

`ArcaGenkCinematic` (4:5) dan `ArcaGenkCinematicStory` (9:16), 18 detik, `src/ArcaGenk/cinematic/`:

1. Hook "Punya Usaha?" → angka menghitung 00 → 24 JAM (kamera 3D)
2. Whip-pan vertikal → dashboard pesanan bergulir dalam perspektif 3D
3. Portal melingkar → kalimat dengan pill "di Google"
4. Pill berubah jadi kartu website, angka menghitung, kursor klik "Publish" → kamera tilt 3D
5. Whip-pan horizontal → rel kartu layanan → kamera mundur jadi grid 2x2
6. Crane tilt-away → poster feed sebagai end card

```bash
npx remotion render ArcaGenkCinematic out/arcagenk-cinematic-4x5.mp4
```
