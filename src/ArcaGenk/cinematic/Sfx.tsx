import React from "react";
import { Audio, Easing, interpolate, Sequence, staticFile } from "remotion";

type Cue = { at: number; src: string; volume: number };

/**
 * Daftar sound effect (frame global @30fps) yang disinkronkan
 * dengan animasi di ArcaGenkCinematic.
 */
const buildCues = (counterTo: number): Cue[] => {
  const cues: Cue[] = [
    // Scene 1: hook
    { at: 4, src: "pop", volume: 0.5 },
    { at: 11, src: "pop", volume: 0.55 },
    // Scene 1 -> 2: whip-pan vertikal
    { at: 97, src: "whoosh", volume: 0.7 },
    // Scene 2: pill notifikasi pesanan
    { at: 114, src: "notify", volume: 0.45 },
    // Scene 2 -> 3: portal melingkar
    { at: 152, src: "riser", volume: 0.45 },
    // Scene 3: pill "di Google"
    { at: 180, src: "pop", volume: 0.6 },
    { at: 182, src: "sparkle", volume: 0.35 },
    // Pill -> kartu
    { at: 216, src: "whoosh-soft", volume: 0.55 },
    // Angka statistik muncul
    { at: 248, src: "pop-high", volume: 0.35 },
    { at: 253, src: "pop-high", volume: 0.35 },
    { at: 258, src: "pop-high", volume: 0.35 },
    // Klik "Publish" -> Online
    { at: 290, src: "click", volume: 0.8 },
    { at: 294, src: "success", volume: 0.45 },
    { at: 296, src: "pop-high", volume: 0.25 },
    { at: 300, src: "pop-high", volume: 0.25 },
    { at: 304, src: "pop-high", volume: 0.25 },
    // Scene 4 -> 5: whip-pan horizontal
    { at: 315, src: "whoosh", volume: 0.7 },
    // Kamera mundur ke grid
    { at: 374, src: "whoosh-soft", volume: 0.4 },
    // Scene 5 -> poster: crane + impact
    { at: 410, src: "riser", volume: 0.45 },
    { at: 434, src: "impact", volume: 0.55 },
    { at: 437, src: "sparkle", volume: 0.3 },
    { at: 438, src: "pop-high", volume: 0.3 },
    // Finale: zoom ke GRATIS
    { at: 457, src: "whoosh-soft", volume: 0.4 },
    { at: 467, src: "pop", volume: 0.6 },
    { at: 469, src: "sparkle", volume: 0.4 },
    // Finale: pindah ke CTA, tangan mengetuk, chat masuk
    { at: 497, src: "whoosh-soft", volume: 0.4 },
    { at: 507, src: "click", volume: 0.7 },
    { at: 511, src: "pop-high", volume: 0.35 },
    { at: 517, src: "notify", volume: 0.45 },
    { at: 529, src: "click", volume: 0.5 },
    // Kamera mundur + kilau penutup
    { at: 554, src: "whoosh-soft", volume: 0.35 },
    { at: 554, src: "sparkle", volume: 0.3 },
  ];

  // Tick setiap angka penghitung 00 -> 24 berubah (rumus sama dengan SceneHook)
  let last = 0;
  for (let f = 52; f <= 84; f++) {
    const v = Math.round(
      interpolate(f, [52, 84], [0, counterTo], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      }),
    );
    if (v !== last) {
      cues.push({ at: f, src: "tick", volume: 0.3 });
      last = v;
    }
  }
  return cues;
};

export const Sfx: React.FC<{ volume: number; counterTo: number }> = ({ volume, counterTo }) => {
  if (volume <= 0) return null;
  return (
    <>
      {buildCues(counterTo).map((c, i) => (
        <Sequence key={i} from={c.at} durationInFrames={45} layout="none">
          <Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.volume * volume} />
        </Sequence>
      ))}
    </>
  );
};
