import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, DISPLAY } from "./theme";

/** Frame poster (bukan frame global) untuk tiap momen finale. */
export type FinaleTiming = {
  /** Poster selesai mendarat */
  land: number;
  /** "Gratis konsultasi!" diucapkan */
  gratis: number;
  /** "Pesan sekarang lewat WhatsApp" diucapkan */
  cta: number;
};

// Posisi elemen poster di kanvas desain 1280x1600
export const POS = {
  badge: { x: 1098, y: 612 },
  ctaButton: { x: 265, y: 1484 },
  waNumber: { x: 970, y: 1462 },
  ctaBar: { x: 640, y: 1484 },
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const COLORS = [C.yellow, C.pink, C.blue, C.green, C.white];

/** Confetti dengan fisika sederhana (deterministik). */
const Confetti: React.FC<{
  start: number;
  x: number;
  y: number;
  count: number;
  angle: number; // derajat, 0 = kanan, -90 = atas
  spread: number;
  power: number;
  seed: string;
}> = ({ start, x, y, count, angle, spread, power, seed }) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  if (t < 0 || t > 110) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const a = ((angle + (r("a") - 0.5) * spread) * Math.PI) / 180;
        const v = power * (0.55 + r("v") * 0.6);
        const drag = Math.pow(0.975, t);
        const dist = (1 - drag) / (1 - 0.975);
        const px = x + Math.cos(a) * v * dist;
        const py = y + Math.sin(a) * v * dist + 0.5 * 0.9 * t * t * 0.55;
        const rot = t * (r("r") - 0.5) * 30;
        const flip = Math.cos(t / (3 + r("f") * 4));
        const size = 14 + r("s") * 16;
        const isCircle = r("c") > 0.65;
        const life = interpolate(t, [70, 110], [1, 0], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: size,
              height: isCircle ? size : size * 0.55,
              borderRadius: isCircle ? "50%" : 3,
              background: COLORS[Math.floor(r("col") * COLORS.length)],
              border: `2px solid ${C.navy}`,
              transform: `translate(-50%, -50%) rotate(${rot}deg) scaleX(${flip})`,
              opacity: life,
            }}
          />
        );
      })}
    </>
  );
};

const Sparkle: React.FC<{ x: number; y: number; size: number; phase: number; start: number }> = ({
  x,
  y,
  size,
  phase,
  start,
}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const tw = Math.max(0, Math.sin((frame - start) / 9 + phase));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        transform: `scale(${tw}) rotate(${frame * 2}deg)`,
      }}
    >
      <path
        d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z"
        fill={C.yellow}
        stroke={C.navy}
        strokeWidth={3}
      />
    </svg>
  );
};

const Hand: React.FC = () => (
  <svg width={110} height={130} viewBox="0 0 110 130">
    <path
      d="M40 8 C46 8 50 12 50 18 V58 L56 56 C60 48 72 48 74 58 C78 52 90 52 92 62 C96 58 106 60 106 72 V92 C106 112 92 126 72 126 H58 C44 126 36 118 28 106 L8 74 C4 66 14 58 22 64 L30 72 V18 C30 12 34 8 40 8Z"
      fill={C.white}
      stroke={C.navy}
      strokeWidth={6}
      strokeLinejoin="round"
    />
  </svg>
);

const ChatBubble: React.FC = () => (
  <svg width={120} height={110} viewBox="0 0 120 110">
    <path
      d="M60 6 C90 6 114 26 114 52 C114 78 90 98 60 98 C52 98 44 97 37 94 L12 104 L20 82 C11 74 6 63 6 52 C6 26 30 6 60 6Z"
      fill={C.green}
      stroke={C.navy}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* gagang telepon */}
    <path
      d="M44 34 C40 34 37 38 38 42 C41 58 52 69 68 72 C72 73 76 70 76 66 L76 60 L66 56 L61 61 C54 58 50 54 47 47 L52 42 L48 32Z"
      fill={C.white}
      stroke={C.navy}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </svg>
);

/** Lapisan di BELAKANG ilustrasi: sinar berputar di belakang badge GRATIS. */
export const FinaleBackdrop: React.FC<{ timing: FinaleTiming }> = ({ timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - timing.gratis + 4, fps, config: { damping: 15 } });
  if (s <= 0.001) return null;
  const R = 330;
  return (
    <div
      style={{
        position: "absolute",
        left: POS.badge.x - R,
        top: POS.badge.y - R,
        width: R * 2,
        height: R * 2,
        borderRadius: "50%",
        background: `repeating-conic-gradient(${C.yellow} 0deg 9deg, transparent 9deg 22.5deg)`,
        WebkitMaskImage: "radial-gradient(circle, black 30%, transparent 70%)",
        maskImage: "radial-gradient(circle, black 30%, transparent 70%)",
        opacity: s * 0.85,
        transform: `scale(${s}) rotate(${frame * 1.2}deg)`,
      }}
    />
  );
};

/** Lapisan di ATAS poster: confetti, cincin, tangan, gelembung chat, kilau. */
export const FinaleOverlay: React.FC<{ timing: FinaleTiming }> = ({ timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { land, gratis, cta } = timing;

  // Cincin dari badge GRATIS
  const rings = [0, 7, 14].map((d) => {
    const p = interpolate(frame, [gratis + d, gratis + d + 28], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    return p;
  });

  // Tangan mengetuk tombol "Pesan Sekarang!"
  const handIn = interpolate(frame, [cta - 16, cta - 2], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const tap = interpolate(frame, [cta - 2, cta + 2, cta + 8], [1, 0.82, 1], clamp);
  const tap2 = interpolate(frame, [cta + 20, cta + 24, cta + 30], [1, 0.82, 1], clamp);
  const tapRipple = interpolate(frame, [cta + 1, cta + 22], [0, 1], clamp);
  const handX = interpolate(handIn, [0, 1], [POS.ctaButton.x + 260, POS.ctaButton.x + 40]);
  const handY = interpolate(handIn, [0, 1], [POS.ctaButton.y + 260, POS.ctaButton.y - 6]);

  // Gelembung chat di atas nomor WA
  const bubble = spring({ frame: frame - cta - 8, fps, config: { damping: 9, stiffness: 170 } });
  const bob = Math.sin((frame - cta) / 7) * 6;

  // Garis sorot di bawah nomor WA
  const underline = interpolate(frame, [cta + 12, cta + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  // Kilau menyapu badge brand
  const shine = interpolate(frame, [cta + 45, cta + 70], [-250, 1500], clamp);
  const brandRects = [
    [65, 148, 312, 122],
    [400, 148, 308, 122],
    [730, 148, 458, 122],
  ];

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Bintang berkedip di sekeliling poster */}
      {[
        [40, 300],
        [1240, 300],
        [600, 560],
        [1230, 1040],
        [40, 1060],
        [1220, 1400],
        [470, 300],
        [30, 1400],
      ].map(([x, y], i) => (
        <Sparkle key={i} x={x} y={y} size={34 + (i % 3) * 10} phase={i * 1.3} start={land + i * 3} />
      ))}

      {/* Cincin GRATIS */}
      {rings.map((p, i) =>
        p > 0 && p < 1 ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left: POS.badge.x - 110 - p * 170,
              top: POS.badge.y - 110 - p * 170,
              width: 220 + p * 340,
              height: 220 + p * 340,
              borderRadius: "50%",
              border: `${8 * (1 - p) + 2}px solid ${i % 2 ? C.yellow : C.pink}`,
              opacity: 1 - p,
            }}
          />
        ) : null,
      )}

      {/* Sorotan nomor WA */}
      <div
        style={{
          position: "absolute",
          left: 772,
          top: 1490,
          width: 420 * underline,
          height: 8,
          borderRadius: 4,
          background: C.yellow,
        }}
      />

      {/* Kilau di badge brand */}
      {brandRects.map(([x, y, w, h], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + 5,
            top: y + 5,
            width: w - 10,
            height: h - 10,
            borderRadius: 22,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -20,
              bottom: -20,
              left: shine - x,
              width: 90,
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)",
              transform: "skewX(-20deg)",
            }}
          />
        </div>
      ))}

      {/* Ripple ketukan */}
      {tapRipple > 0 && tapRipple < 1 ? (
        <div
          style={{
            position: "absolute",
            left: POS.ctaButton.x + 20 - 80 * tapRipple,
            top: POS.ctaButton.y - 30 - 80 * tapRipple,
            width: 160 * tapRipple,
            height: 160 * tapRipple,
            borderRadius: "50%",
            border: `6px solid ${C.yellow}`,
            opacity: 1 - tapRipple,
          }}
        />
      ) : null}

      {/* Gelembung chat */}
      <div
        style={{
          position: "absolute",
          left: 1080,
          top: 1300,
          transform: `translate(-50%, -50%) translateY(${bob}px) scale(${bubble}) rotate(${(1 - bubble) * -30 + 6}deg)`,
        }}
      >
        <ChatBubble />
        <div
          style={{
            position: "absolute",
            right: -14,
            top: -10,
            minWidth: 40,
            height: 40,
            borderRadius: 20,
            background: C.pink,
            border: `4px solid ${C.navy}`,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 22,
            color: C.white,
          }}
        >
          1
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 870,
          top: 1290,
          transform: `translate(-50%, -50%) scale(${bubble})`,
          transformOrigin: "right center",
          opacity: interpolate(frame, [cta + 60, cta + 70], [1, 0], clamp),
          background: C.white,
          border: `4px solid ${C.navy}`,
          borderRadius: 18,
          padding: "8px 16px",
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: 24,
          color: C.navy,
          whiteSpace: "nowrap",
          boxShadow: `4px 6px 0 ${C.navy}`,
        }}
      >
        Halo, mau bikin website!
      </div>

      {/* Tangan */}
      <div
        style={{
          position: "absolute",
          left: handX,
          top: handY,
          opacity: handIn,
          transform: `rotate(-18deg) scale(${tap * tap2})`,
          transformOrigin: "40px 10px",
        }}
      >
        <Hand />
      </div>

      {/* Confetti */}
      <Confetti start={land} x={0} y={1600} count={45} angle={-62} spread={40} power={60} seed="L" />
      <Confetti start={land} x={1280} y={1600} count={45} angle={-118} spread={40} power={60} seed="R" />
      <Confetti
        start={cta + 2}
        x={POS.ctaButton.x}
        y={POS.ctaButton.y - 20}
        count={28}
        angle={-80}
        spread={90}
        power={34}
        seed="C"
      />
    </div>
  );
};
