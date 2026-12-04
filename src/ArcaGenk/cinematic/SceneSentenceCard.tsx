import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BODY, C, DISPLAY, OUTLINE } from "../theme";
import { clamp, formatId, lerp, prog } from "./helpers";

const Cursor: React.FC = () => (
  <svg width={64} height={82} viewBox="0 0 70 90">
    <path
      d="M6 4 L6 72 L24 56 L38 86 L52 80 L38 50 L62 48Z"
      fill={C.navy}
      stroke={C.white}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </svg>
);

const Stat: React.FC<{
  label: string;
  value: string;
  sub: string;
  hi?: boolean;
  grow: number;
}> = ({ label, value, sub, hi, grow }) => (
  <div
    style={{
      flex: hi ? 1.25 : 1,
      borderRadius: 22,
      border: `${OUTLINE - 1}px solid ${C.navy}`,
      background: hi ? C.green : C.cream,
      padding: "18px 22px",
      boxSizing: "border-box",
      transform: `translateY(${hi ? -10 : 0}px) scale(${0.85 + grow * 0.15})`,
      opacity: grow,
      boxShadow: hi ? `6px 10px 0 ${C.navy}` : undefined,
    }}
  >
    <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, letterSpacing: 3, color: `${C.navy}aa` }}>
      {label}
    </div>
    <div
      style={{
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: hi ? 66 : 54,
        color: C.navy,
        lineHeight: 1.15,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {value}
    </div>
    <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 19, color: `${C.navy}bb` }}>{sub}</div>
  </div>
);

/**
 * Scene 3+4: kalimat dengan pill sorotan, lalu pill
 * berubah bentuk (morph) menjadi kartu website.
 */
export const SceneSentenceCard: React.FC<{
  sentenceTop: string;
  sentencePill: string;
  sentenceBottom: string;
  cardUrl: string;
  cardTitle: string;
  cardHighlight: string;
  buttonIdle: string;
  buttonDone: string;
}> = (p) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // --- Kalimat ---
  const fontSize = Math.min(
    78,
    (width * 0.86) / (Math.max(p.sentenceTop.length, p.sentenceBottom.length) * 0.5),
  );
  const pillS = spring({ frame: f - 20, fps, config: { damping: 9, stiffness: 160 } });
  const push = prog(f, 34, 62, Easing.inOut(Easing.quad));
  const morph = prog(f, 58, 82);

  const pillW = Math.max(340, p.sentencePill.length * fontSize * 0.56 + 90);
  const pillH = fontSize * 1.55;
  const cardW = Math.min(width * 0.88, 920);
  const cardH = 640;

  const boxW = lerp(pillW, cardW, morph);
  const boxH = lerp(pillH, cardH, morph);
  const boxR = lerp(pillH / 2, 34, morph);
  const boxBg = interpolateColors(morph, [0, 1], [C.yellow, C.white]);

  const words = (line: string, offset: number) =>
    line.split(" ").map((w, i) => {
      const t = prog(f, 2 + (offset + i) * 4, 14 + (offset + i) * 4, Easing.out(Easing.cubic));
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            margin: `0 ${fontSize * 0.13}px`,
            opacity: t,
            transform: `translateY(${(1 - t) * 30}px)`,
            filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined,
          }}
        >
          {w}
        </span>
      );
    });

  const topCount = p.sentenceTop.split(" ").length;
  const lineStyle: React.CSSProperties = {
    fontFamily: DISPLAY,
    fontWeight: 600,
    fontSize,
    color: C.navy,
    whiteSpace: "nowrap",
    lineHeight: 1.1,
  };

  // --- Kartu ---
  const content = prog(f, 80, 94, Easing.out(Easing.cubic));
  const st = (d: number) => spring({ frame: f - d, fps, config: { damping: 14 } });
  const countT = interpolate(f, [88, 122], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  // Kursor & klik
  const btnW = 300;
  const btnH = 72;
  const btnX = cardW - 44 - btnW / 2;
  const btnY = cardH - 40 - btnH / 2;
  const cur = prog(f, 104, 128);
  const curX = lerp(cardW + 220, btnX + 10, cur);
  const curY = lerp(cardH + 260, btnY + 6, cur);
  const curIn = prog(f, 102, 110);
  const press = interpolate(f, [130, 134, 140], [1, 0.9, 1], clamp);
  const done = f >= 134;
  const ripple = prog(f, 134, 152, Easing.out(Easing.cubic));

  // Kamera tilt 3D setelah klik
  const tilt = prog(f, 138, 168);

  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.navy}14 2px, transparent 2px)`,
          backgroundSize: "36px 36px",
          backgroundPosition: `${f * 0.5}px 0`,
        }}
      />

      {/* Kalimat (pill berada di tengah layar) */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${1 + push * 0.1 + morph * 0.5})`,
          opacity: 1 - morph * 1.6,
          filter: morph > 0 ? `blur(${morph * 14}px)` : undefined,
        }}
      >
        <div style={lineStyle}>{words(p.sentenceTop, 0)}</div>
        <div style={{ height: pillH + fontSize * 0.4 }} />
        <div style={lineStyle}>{words(p.sentenceBottom, topCount + 1)}</div>
      </AbsoluteFill>

      {/* Pill -> kartu */}
      <AbsoluteFill style={{ perspective: 1700 }}>
        <div
          style={{
            position: "absolute",
            left: width / 2 - boxW / 2,
            top: height / 2 - boxH / 2,
            width: boxW,
            height: boxH,
            transform: `scale(${pillS * (1 + push * 0.1)}) translateX(${-tilt * 40}px) rotateX(${tilt * 12}deg) rotateY(${tilt * -18}deg) scale(${1 + tilt * 0.22})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: boxR,
              background: boxBg,
              border: `${OUTLINE}px solid ${C.navy}`,
              boxShadow: `${lerp(5, 12, morph)}px ${lerp(8, 18, morph)}px 0 ${C.navy}`,
              overflow: "hidden",
            }}
          >
            {/* Teks pill */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: fontSize * 1.05,
                color: C.navy,
                whiteSpace: "nowrap",
                opacity: 1 - morph * 4,
              }}
            >
              {p.sentencePill}
            </div>

            {/* Isi kartu */}
            <div style={{ position: "absolute", inset: 0, opacity: content }}>
              <div
                style={{
                  height: 60,
                  background: C.yellow,
                  borderBottom: `${OUTLINE - 1}px solid ${C.navy}`,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 24px",
                  gap: 10,
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: C.navy }} />
                ))}
                <div
                  style={{
                    marginLeft: 18,
                    background: C.white,
                    border: `3px solid ${C.navy}`,
                    borderRadius: 20,
                    padding: "3px 20px",
                    fontFamily: BODY,
                    fontWeight: 800,
                    fontSize: 20,
                    color: C.navy,
                  }}
                >
                  https://{p.cardUrl}
                </div>
              </div>
              <div style={{ padding: "26px 40px 0" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: BODY,
                    fontWeight: 800,
                    fontSize: 17,
                    letterSpacing: 3,
                    color: `${C.navy}88`,
                  }}
                >
                  <span>ARCA GENK · WEBSITE BUILDER</span>
                  <span>4 HALAMAN SIAP</span>
                </div>
                <div
                  style={{
                    fontFamily: DISPLAY,
                    fontWeight: 600,
                    fontSize: 58,
                    color: C.navy,
                    marginTop: 8,
                    opacity: st(84),
                    transform: `translateY(${(1 - st(84)) * 20}px)`,
                  }}
                >
                  {p.cardTitle} <span style={{ color: C.blue }}>{p.cardHighlight}</span>
                </div>
                <div style={{ display: "flex", gap: 18, marginTop: 28, alignItems: "stretch" }}>
                  <Stat label="PENGUNJUNG" value={formatId(1240 * countT)} sub="bulan ini" grow={st(88)} />
                  <Stat
                    hi
                    label="PESANAN"
                    value={`+${Math.round(38 * countT)}`}
                    sub="naik minggu ini"
                    grow={st(93)}
                  />
                  <Stat
                    label="RATING"
                    value={`${(4.9 * countT).toFixed(1)}★`}
                    sub="dari pelanggan"
                    grow={st(98)}
                  />
                </div>
              </div>

              {/* Chip setelah publish */}
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  bottom: 48,
                  display: "flex",
                  gap: 10,
                }}
              >
                {["Mobile friendly", "SEO siap", "Domain aktif"].map((c, i) => {
                  const s = spring({ frame: f - 136 - i * 4, fps, config: { damping: 12 } });
                  return (
                    <div
                      key={c}
                      style={{
                        fontFamily: BODY,
                        fontWeight: 800,
                        fontSize: 18,
                        color: C.navy,
                        background: `${C.green}55`,
                        border: `2px solid ${C.green}`,
                        borderRadius: 20,
                        padding: "6px 14px",
                        opacity: s,
                        transform: `scale(${s})`,
                      }}
                    >
                      ✓ {c}
                    </div>
                  );
                })}
              </div>

              {/* Tombol */}
              <div
                style={{
                  position: "absolute",
                  left: btnX - btnW / 2,
                  top: btnY - btnH / 2,
                  width: btnW,
                  height: btnH,
                  borderRadius: btnH / 2,
                  background: done ? C.green : C.navy,
                  border: `${OUTLINE - 1}px solid ${C.navy}`,
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: DISPLAY,
                  fontWeight: 600,
                  fontSize: 28,
                  color: done ? C.navy : C.white,
                  transform: `scale(${press})`,
                }}
              >
                {done ? `✓ ${p.buttonDone}` : p.buttonIdle}
              </div>
            </div>
          </div>

          {/* Ripple klik */}
          <div
            style={{
              position: "absolute",
              left: btnX - 90 * ripple,
              top: btnY - 90 * ripple,
              width: 180 * ripple,
              height: 180 * ripple,
              borderRadius: "50%",
              border: `5px solid ${C.green}`,
              opacity: ripple > 0 && ripple < 1 ? 1 - ripple : 0,
            }}
          />

          {/* Kursor */}
          <div
            style={{
              position: "absolute",
              left: curX,
              top: curY,
              opacity: curIn,
              transform: `scale(${press})`,
              transformOrigin: "top left",
            }}
          >
            <Cursor />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
