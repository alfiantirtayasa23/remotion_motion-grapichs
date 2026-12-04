import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { FinaleBackdrop, FinaleOverlay, type FinaleTiming } from "./Finale";
import { Illustration } from "./Illustration";
import { BODY, C, DISPLAY, sticker } from "./theme";

export const arcaGenkSchema = z.object({
  tagline: z.string(),
  brand: z.tuple([z.string(), z.string(), z.string()]),
  headline1: z.string(),
  headline2: z.string(),
  highlight: z.string(),
  badgeTop: z.string(),
  badgeBottom: z.string(),
  services: z
    .array(z.object({ title: z.string(), subtitle: z.string() }))
    .length(4),
  cta: z.string(),
  waLabel: z.string(),
  waNumber: z.string(),
});

export type ArcaGenkProps = z.infer<typeof arcaGenkSchema>;

// Desain dibuat di kanvas 1280x1600 (ukuran poster), lalu diskalakan
// agar pas dengan ukuran komposisi (mis. 1080x1350).
const DESIGN_W = 1280;
const DESIGN_H = 1600;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useSpring = (delay: number, damping = 12, stiffness = 160) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

/** Badge brand yang "jatuh" dari atas lalu memantul. */
const BrandBadge: React.FC<{
  text: string;
  x: number;
  w: number;
  bg: string;
  color: string;
  delay: number;
  tilt: number;
}> = ({ text, x, w, bg, color, delay, tilt }) => {
  const s = useSpring(delay, 10, 180);
  const frame = useCurrentFrame();
  const wobble = frame > delay + 30 ? Math.sin((frame - delay) / 25) * 1.2 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 148,
        width: w,
        height: 122,
        ...sticker(bg, 28, 10),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: 96,
        letterSpacing: 1,
        color,
        transform: `translateY(${(1 - s) * -420}px) rotate(${tilt + (1 - s) * 25 + wobble}deg)`,
      }}
    >
      {text}
    </div>
  );
};

/** Kalimat yang muncul kata per kata. */
const Words: React.FC<{
  text: string;
  delay: number;
  x: number;
  y: number;
}> = ({ text, delay, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        gap: 26,
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: 104,
        color: C.navy,
        lineHeight: 1,
        letterSpacing: -1,
      }}
    >
      {text.split(" ").map((word, i) => {
        const s = spring({
          frame: frame - delay - i * 6,
          fps,
          config: { damping: 11, stiffness: 170 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `translateY(${(1 - s) * 60}px) scale(${0.6 + s * 0.4})`,
              opacity: Math.min(1, s * 2),
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const ServiceCard: React.FC<{
  title: string;
  subtitle: string;
  x: number;
  y: number;
  bg: string;
  light?: boolean;
  delay: number;
  fromLeft: boolean;
}> = ({ title, subtitle, x, y, bg, light, delay, fromLeft }) => {
  const s = useSpring(delay, 14, 140);
  const color = light ? C.white : C.navy;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 568,
        height: 128,
        ...sticker(bg, 26, 9),
        padding: "22px 30px",
        transform: `translateX(${(1 - s) * (fromLeft ? -800 : 800)}px) rotate(${(1 - s) * (fromLeft ? -6 : 6)}deg)`,
      }}
    >
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color, lineHeight: 1.1 }}>
        {title}
      </div>
      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 24, color, marginTop: 4 }}>
        {subtitle}
      </div>
    </div>
  );
};

const CtaBar: React.FC<{
  cta: string;
  waLabel: string;
  waNumber: string;
  delay: number;
  boostAt?: number;
}> = ({ cta, waLabel, waNumber, delay, boostAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(delay, 13, 130);
  const k1 = boostAt === undefined ? 0 : spring({ frame: frame - boostAt, fps, config: { damping: 8, stiffness: 170 } });
  const k2 = boostAt === undefined ? 0 : spring({ frame: frame - boostAt - 28, fps, config: { damping: 14 } });
  const boost = 1 + 0.07 * k1 - 0.05 * k2;
  const ctaPop = useSpring(delay + 10, 8, 200);
  const pulse =
    frame > delay + 40 ? 1 + Math.max(0, Math.sin((frame - delay) / 7)) * 0.06 : 1;

  // Nomor WA diketik satu per satu
  const full = `${waLabel} ${waNumber}`;
  const chars = Math.floor(
    interpolate(frame, [delay + 18, delay + 18 + full.length * 1.6], [0, full.length], clamp),
  );
  const caretOn = Math.floor(frame / 8) % 2 === 0 && chars < full.length + 1;

  // Kilau yang menyapu bar
  const shine = interpolate((frame - delay - 50) % 90, [0, 30], [-300, 1400], clamp);

  return (
    <div
      style={{
        position: "absolute",
        left: 62,
        top: 1428,
        width: 1156,
        height: 112,
        background: C.navy,
        borderRadius: 32,
        overflow: "hidden",
        transform: `translateY(${(1 - s) * 260}px) scale(${boost})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: shine,
          width: 120,
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)",
          transform: "skewX(-20deg)",
          display: frame > delay + 50 ? "block" : "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 38,
          top: 28,
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: 48,
          color: C.yellow,
          transform: `scale(${ctaPop * pulse * (1 + 0.12 * k1 - 0.1 * k2)})`,
          transformOrigin: "left center",
        }}
      >
        {cta}
      </div>
      <div
        style={{
          position: "absolute",
          right: 26,
          top: 16,
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: 32,
          color: C.white,
          whiteSpace: "pre",
        }}
      >
        {full.slice(0, chars)}
        <span style={{ opacity: caretOn ? 1 : 0, color: C.yellow }}>|</span>
      </div>
    </div>
  );
};

export const ArcaGenkPromo: React.FC<
  ArcaGenkProps & {
    readonly fadeOut?: boolean;
    /** Frame poster untuk animasi finale (dipakai versi sinematik). */
    readonly finale?: FinaleTiming;
  }
> = ({ fadeOut = true, finale, ...props }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const scale = Math.min(width / DESIGN_W, height / DESIGN_H);

  const tag = useSpring(4, 12, 200);
  const highlight = useSpring(82, 8, 200);

  // Fade out di akhir agar enak di-loop
  const out = !fadeOut ? 1 : interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { ...clamp, easing: Easing.in(Easing.quad) },
  );

  const cardColors: [string, boolean][] = [
    [C.yellow, false],
    [C.blue, true],
    [C.pink, false],
    [C.green, false],
  ];

  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      {/* Pola titik halus */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.navy}14 2px, transparent 2px)`,
          backgroundSize: "36px 36px",
          backgroundPosition: `${frame * 0.4}px ${frame * 0.4}px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: (width - DESIGN_W * scale) / 2,
          top: (height - DESIGN_H * scale) / 2,
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          opacity: out,
        }}
      >
        {/* Tagline pill */}
        <div
          style={{
            position: "absolute",
            left: 62,
            top: 62,
            height: 64,
            padding: "0 30px",
            ...sticker(C.white, 32, 0),
            display: "flex",
            alignItems: "center",
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: 26,
            color: C.navy,
            transform: `scale(${tag})`,
            transformOrigin: "left center",
          }}
        >
          {props.tagline}
        </div>

        <BrandBadge text={props.brand[0]} x={65} w={312} bg={C.blue} color={C.white} delay={12} tilt={-2} />
        <BrandBadge text={props.brand[1]} x={400} w={308} bg={C.pink} color={C.navy} delay={20} tilt={1} />
        <BrandBadge text={props.brand[2]} x={730} w={458} bg={C.yellow} color={C.navy} delay={28} tilt={-1} />

        <Words text={props.headline1} delay={50} x={65} y={312} />
        <Words text={props.headline2} delay={64} x={65} y={425} />

        {/* Highlight "Website!" distempel */}
        <div
          style={{
            position: "absolute",
            left: 630,
            top: 404,
            height: 118,
            padding: "0 22px",
            ...sticker(C.yellow, 22, 8),
            display: "flex",
            alignItems: "center",
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 104,
            color: C.navy,
            letterSpacing: -1,
            transform: `scale(${interpolate(highlight, [0, 1], [2.6, 1])}) rotate(${-3 + (1 - highlight) * 15}deg)`,
            opacity: Math.min(1, highlight * 3),
          }}
        >
          {props.highlight}
        </div>

        {finale ? <FinaleBackdrop timing={finale} /> : null}
        <Sequence from={95} layout="none">
          <Illustration
            badgeTop={props.badgeTop}
            badgeBottom={props.badgeBottom}
            badgeBoostAt={finale ? finale.gratis - 95 : undefined}
          />
        </Sequence>

        {props.services.map((sv, i) => (
          <ServiceCard
            key={i}
            title={sv.title}
            subtitle={sv.subtitle}
            x={i % 2 === 0 ? 65 : 652}
            y={i < 2 ? 1075 : 1225}
            bg={cardColors[i][0]}
            light={cardColors[i][1]}
            delay={225 + i * 9}
            fromLeft={i % 2 === 0}
          />
        ))}

        <CtaBar
          cta={props.cta}
          waLabel={props.waLabel}
          waNumber={props.waNumber}
          delay={285}
          boostAt={finale?.cta}
        />
        {finale ? <FinaleOverlay timing={finale} /> : null}
      </div>
    </AbsoluteFill>
  );
};

export const arcaGenkDefaults: ArcaGenkProps = {
  tagline: "Jasa Pembuatan Website",
  brand: ["ARCA", "GENK", "WEBSITE"],
  headline1: "Punya Usaha?",
  headline2: "Wajib Punya",
  highlight: "Website!",
  badgeTop: "GRATIS",
  badgeBottom: "Konsultasi",
  services: [
    { title: "Company Profile", subtitle: "Tampil profesional, dipercaya klien" },
    { title: "Toko Online", subtitle: "Jualan 24 jam, tanpa libur" },
    { title: "Landing Page", subtitle: "Cocok untuk promo dan iklan" },
    { title: "Sekolah & Organisasi", subtitle: "Informasi rapi dan mudah diakses" },
  ],
  cta: "Pesan Sekarang!",
  waLabel: "NO WA :",
  waNumber: "088216134753",
};
