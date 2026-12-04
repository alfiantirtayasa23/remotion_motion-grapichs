import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BODY, C, DISPLAY, OUTLINE, sticker } from "../theme";
import { lerp, prog } from "./helpers";

const stroke = { stroke: C.navy, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const ICONS: React.ReactNode[] = [
  // Gedung (company profile)
  <svg key="0" width={90} height={90} viewBox="0 0 90 90" fill="none">
    <rect x={18} y={14} width={54} height={66} rx={6} fill={C.white} {...stroke} />
    {[28, 44, 60].map((x) =>
      [26, 42].map((y) => <rect key={`${x}${y}`} x={x - 5} y={y} width={10} height={10} rx={2} fill={C.blue} />),
    )}
    <rect x={37} y={60} width={16} height={20} fill={C.yellow} {...stroke} />
  </svg>,
  // Keranjang (toko online)
  <svg key="1" width={90} height={90} viewBox="0 0 90 90" fill="none">
    <path d="M10 18 H22 L32 58 H70 L80 30 H26" fill={C.yellow} {...stroke} />
    <circle cx={38} cy={72} r={7} fill={C.navy} />
    <circle cx={64} cy={72} r={7} fill={C.navy} />
  </svg>,
  // Megafon (landing page)
  <svg key="2" width={90} height={90} viewBox="0 0 90 90" fill="none">
    <path d="M14 36 H30 L66 16 V74 L30 54 H14Z" fill={C.yellow} {...stroke} />
    <path d="M30 54 L36 76 H46 L42 56" fill={C.white} {...stroke} />
    <path d="M76 34 Q84 45 76 56" {...stroke} />
  </svg>,
  // Toga (sekolah)
  <svg key="3" width={90} height={90} viewBox="0 0 90 90" fill="none">
    <path d="M45 16 L84 34 L45 52 L6 34Z" fill={C.blue} {...stroke} />
    <path d="M22 42 V62 Q45 76 68 62 V42" fill={C.white} {...stroke} />
    <path d="M80 36 V58" {...stroke} />
  </svg>,
];

const COLORS: [string, boolean][] = [
  [C.yellow, false],
  [C.blue, true],
  [C.pink, false],
  [C.green, false],
];

/** Scene 5: deretan kartu layanan (rail), lalu kamera mundur jadi grid 2x2. */
export const SceneServices: React.FC<{
  kicker: string;
  heading: string;
  headingHighlight: string;
  services: { title: string; subtitle: string }[];
}> = ({ kicker, heading, headingHighlight, services }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cw = 430;
  const ch = 500;
  const gap = 44;
  const step = cw + gap;

  // Pan kamera di sepanjang rel, lalu tarik mundur ke grid
  const pan = interpolate(f, [0, 66], [1.5 * step + width * 0.12, -1.5 * step + step * 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 0.1, 0.4, 1),
  });
  const pull = prog(f, 58, 90);

  const headTop = height * 0.1;
  const gridTop = headTop + 230;
  const gridH = height - gridTop - height * 0.08;
  const ggap = 30;
  const gs = Math.min(1, (width * 0.9 - ggap) / 2 / cw, (gridH - ggap) / 2 / ch);
  const gridCenterY = gridTop + gridH / 2 - height / 2;

  const headIn = spring({ frame: f - 4, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.navy}14 2px, transparent 2px)`,
          backgroundSize: "36px 36px",
          backgroundPosition: `${-f * 2}px 0`,
        }}
      />

      {/* Judul */}
      <div
        style={{
          position: "absolute",
          top: headTop,
          width: "100%",
          textAlign: "center",
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -30}px)`,
        }}
      >
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: `${C.navy}99` }}>
          {kicker}
        </div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 96, color: C.navy, lineHeight: 1.15 }}>
          {heading}{" "}
          <span
            style={{
              display: "inline-block",
              ...sticker(C.pink, 22, 7),
              padding: "0 20px",
              transform: "rotate(-2deg)",
            }}
          >
            {headingHighlight}
          </span>
        </div>
      </div>

      {/* Kartu */}
      <AbsoluteFill style={{ perspective: 1600 }}>
        <AbsoluteFill
          style={{
            transform: `rotateY(${lerp(-20, 0, pull)}deg) rotateX(${lerp(6, 0, pull)}deg)`,
          }}
        >
          {services.map((sv, i) => {
            const enter = spring({ frame: f - i * 5, fps, config: { damping: 14 } });
            const railX = (i - 1.5) * step + pan;
            const railY = 140;
            const col = i % 2;
            const row = Math.floor(i / 2);
            const gridX = (col - 0.5) * (cw * gs + ggap);
            const gridY = gridCenterY + (row - 0.5) * (ch * gs + ggap);
            const x = lerp(railX, gridX, pull);
            const y = lerp(railY, gridY, pull);
            const s = lerp(1, gs, pull);
            const [bg, light] = COLORS[i % COLORS.length];
            const color = light ? C.white : C.navy;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: width / 2 - cw / 2,
                  top: height / 2 - ch / 2,
                  width: cw,
                  height: ch,
                  ...sticker(bg, 34, 12),
                  padding: 36,
                  transform: `translate(${x}px, ${y + (1 - enter) * 300}px) scale(${s})`,
                  opacity: enter,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    width: 130,
                    height: 130,
                    borderRadius: 65,
                    background: C.cream,
                    border: `${OUTLINE}px solid ${C.navy}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {ICONS[i % ICONS.length]}
                </div>
                <div
                  style={{
                    position: "absolute",
                    right: 30,
                    top: 18,
                    fontFamily: DISPLAY,
                    fontWeight: 700,
                    fontSize: 110,
                    color: "transparent",
                    WebkitTextStroke: `3px ${light ? C.white : C.navy}`,
                    opacity: 0.35,
                  }}
                >
                  0{i + 1}
                </div>
                <div style={{ flex: 1 }} />
                <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 50, color, lineHeight: 1.05 }}>
                  {sv.title}
                </div>
                <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 27, color, marginTop: 10 }}>
                  {sv.subtitle}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
