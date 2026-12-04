import React from "react";
import {
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { BODY, C } from "../theme";

export const captionSchema = z.object({
  text: z.string(),
  /** Detik mulai */
  from: z.number().min(0),
  /** Detik selesai */
  to: z.number().min(0),
});

export type Caption = z.infer<typeof captionSchema>;

/** Naskah voice over, disesuaikan dengan timing tiap scene. */
export const DEFAULT_SCRIPT: Caption[] = [
  { text: "Punya usaha?", from: 0.06, to: 0.95 },
  { text: "Tokomu bisa buka dua puluh empat jam.", from: 1.2, to: 3.3 },
  { text: "Pesanan masuk, tanpa libur.", from: 3.48, to: 5.3 },
  { text: "Pelanggan mencarimu di Google setiap hari.", from: 5.48, to: 7.75 },
  { text: "Bersama Arca Genk,", from: 7.92, to: 9.0 },
  { text: "website kamu langsung siap online.", from: 9.12, to: 11.05 },
  { text: "Company profile, toko online,", from: 11.22, to: 13.2 },
  { text: "landing page, sampai website sekolah.", from: 13.34, to: 15.45 },
  { text: "Gratis konsultasi!", from: 15.58, to: 16.85 },
  { text: "Pesan sekarang lewat WhatsApp.", from: 16.98, to: 18.55 },
];

const CaptionLine: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 180 } });
  const out = interpolate(f, [dur - 5, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Kata yang sedang diucapkan disorot (perkiraan rata per kata)
  const words = text.split(" ");
  const active = Math.floor((f / Math.max(1, dur - 6)) * words.length);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: height * (height / width > 1.5 ? 0.86 : 0.905),
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(s, out),
        transform: `translateY(${(1 - s) * 30}px)`,
      }}
    >
      <div
        style={{
          maxWidth: width * 0.86,
          background: C.navy,
          border: `4px solid ${C.white}`,
          borderRadius: 24,
          padding: "12px 26px",
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: 36,
          lineHeight: 1.25,
          textAlign: "center",
          color: C.white,
          boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={{ color: i <= active ? C.yellow : C.white }}>
            {w}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Audio voice over + musik (opsional) + caption. */
export const Voiceover: React.FC<{
  voiceover: string;
  voiceoverVolume: number;
  music: string;
  musicVolume: number;
  /** Volume relatif musik saat ada suara (0..1). */
  duckLevel: number;
  showCaptions: boolean;
  captions: Caption[];
}> = ({ voiceover, voiceoverVolume, music, musicVolume, duckLevel, showCaptions, captions }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      {voiceover ? <Audio src={staticFile(voiceover)} volume={voiceoverVolume} /> : null}
      {music ? (
        <Audio
          src={staticFile(music)}
          // Musik mengecil halus saat ada suara (ducking) dan fade out di akhir
          volume={(f) => {
            const t = f / fps;
            let duck = 1;
            if (voiceover) {
              // jarak (detik) ke kalimat terdekat -> transisi halus 0,35 s
              const dist = Math.min(
                ...captions.map((c) => (t < c.from ? c.from - t : t > c.to ? t - c.to : 0)),
              );
              duck = interpolate(dist, [0, 0.35], [duckLevel, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
            }
            const fadeOut = interpolate(f, [durationInFrames - 30, durationInFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return musicVolume * duck * fadeOut;
          }}
        />
      ) : null}
      {showCaptions
        ? captions.map((c, i) => {
            const from = Math.round(c.from * fps);
            const dur = Math.max(1, Math.round((c.to - c.from) * fps));
            return (
              <Sequence key={i} from={from} durationInFrames={dur} layout="none">
                <CaptionLine text={c.text} dur={dur} />
              </Sequence>
            );
          })
        : null}
    </>
  );
};
