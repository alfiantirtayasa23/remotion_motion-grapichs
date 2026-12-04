import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BODY, C, DISPLAY, sticker } from "../theme";
import { clamp } from "./helpers";

const ROWS: [string, string, string, "LUNAS" | "DIKIRIM" | "BARU"][] = [
  ["Pesanan #1019", "Kaos Polos Hitam (L)", "Rp 89.000", "DIKIRIM"],
  ["Pesanan #1020", "Nasi Goreng Spesial ×2", "Rp 50.000", "LUNAS"],
  ["Pesanan #1021", "Kopi Susu Aren ×3", "Rp 54.000", "LUNAS"],
  ["Pesanan #1022", "Paket Catering 20 box", "Rp 600.000", "BARU"],
  ["Pesanan #1023", "Kue Lapis Legit", "Rp 175.000", "LUNAS"],
  ["Pesanan #1024", "Jasa Desain Logo", "Rp 350.000", "BARU"],
  ["Pesanan #1025", "Sepatu Sneakers 42", "Rp 420.000", "DIKIRIM"],
  ["Pesanan #1026", "Hampers Lebaran", "Rp 250.000", "LUNAS"],
  ["Pesanan #1027", "Les Privat 4x", "Rp 300.000", "BARU"],
];

const TAG: Record<string, string> = {
  LUNAS: C.green,
  DIKIRIM: C.blue,
  BARU: C.yellow,
};

/** Scene 2: dashboard pesanan yang bergulir dalam perspektif 3D. */
export const SceneOrders: React.FC<{
  label: string;
  ordersLabel: string;
  ordersCount: number;
  /** Posisi Y (px) tengah pill notifikasi — dipakai juga oleh portal wipe. */
  pillY: number;
}> = ({ label, ordersLabel, ordersCount, pillY }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const listW = Math.min(width * 0.86, 900);
  const scroll = interpolate(f, [0, 85], [280, -300]);
  const pill = spring({ frame: f - 14, fps, config: { damping: 10, stiffness: 170 } });
  const n = Math.round(interpolate(f, [16, 50], [0, ordersCount], clamp));
  const live = Math.floor(f / 10) % 2 === 0;

  return (
    <AbsoluteFill style={{ background: "#0E1528", overflow: "hidden" }}>
      <AbsoluteFill style={{ perspective: 1500 }}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            transform: `rotateX(28deg) rotateZ(-7deg) translateY(${scroll}px) scale(1.08)`,
          }}
        >
          <div style={{ width: listW, display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: BODY,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: 4,
                color: "rgba(255,255,255,0.55)",
                marginBottom: 8,
              }}
            >
              <span>{label}</span>
              <span style={{ color: C.green }}>
                <span style={{ opacity: live ? 1 : 0.25 }}>●</span> LIVE
              </span>
            </div>
            {ROWS.map(([title, item, amount, tag], i) => {
              const s = spring({ frame: f - i * 3, fps, config: { damping: 200 } });
              const hi = i === 3;
              return (
                <div
                  key={i}
                  style={{
                    height: 100,
                    borderRadius: 20,
                    background: hi ? `${C.green}26` : "rgba(255,255,255,0.06)",
                    border: `2px solid ${hi ? C.green : "rgba(255,255,255,0.1)"}`,
                    display: "flex",
                    alignItems: "center",
                    padding: "0 28px",
                    gap: 22,
                    opacity: s,
                    transform: `translateX(${(1 - s) * 140}px)`,
                    boxShadow: hi ? `0 0 40px ${C.green}55` : undefined,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: TAG[tag],
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, color: C.white }}>
                      {title}
                    </div>
                    <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.5)" }}>
                      {item}
                    </div>
                  </div>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: C.white }}>
                    {amount}
                  </div>
                  <div
                    style={{
                      fontFamily: BODY,
                      fontWeight: 800,
                      fontSize: 16,
                      letterSpacing: 2,
                      padding: "6px 14px",
                      borderRadius: 20,
                      background: TAG[tag],
                      color: tag === "DIKIRIM" ? C.white : C.navy,
                    }}
                  >
                    {tag}
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Vignette atas/bawah */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(#0E1528 0%, transparent 22%, transparent 70%, #0E1528 100%)",
        }}
      />

      {/* Pill notifikasi */}
      <div
        style={{
          position: "absolute",
          top: pillY,
          left: "50%",
          transform: `translate(-50%, -50%) scale(${pill})`,
          ...sticker(C.pink, 40, 0),
          padding: "16px 34px",
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: 28,
          letterSpacing: 3,
          color: C.navy,
          whiteSpace: "nowrap",
          boxShadow: `0 0 50px ${C.pink}88`,
        }}
      >
        ● {n} {ordersLabel}
      </div>
    </AbsoluteFill>
  );
};
