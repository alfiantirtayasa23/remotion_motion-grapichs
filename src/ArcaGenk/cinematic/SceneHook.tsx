import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BODY, C, DISPLAY } from "../theme";
import { clamp, prog } from "./helpers";

/** Scene 1: pertanyaan hook, lalu angka yang menghitung naik. */
export const SceneHook: React.FC<{
  kicker: string;
  question: string;
  counterTo: number;
  counterUnit: string;
  counterSub: string;
}> = ({ kicker, question, counterTo, counterUnit, counterSub }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const words = question.split(" ");
  const aOut = prog(f, 40, 54);
  const bIn = prog(f, 46, 62, Easing.out(Easing.cubic));
  const count = Math.round(
    interpolate(f, [52, 84], [0, counterTo], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const subIn = prog(f, 64, 76, Easing.out(Easing.cubic));

  // Kamera pelan berputar & mendorong masuk
  const camRot = interpolate(f, [0, 115], [-7, 7]);
  const camScale = interpolate(f, [0, 115], [1, 1.08]);
  const kickerIn = spring({ frame: f - 2, fps, config: { damping: 200 } });

  const qSize = Math.min(150, (width * 0.88) / (question.length * 0.5));

  return (
    <AbsoluteFill style={{ background: C.navy, overflow: "hidden" }}>
      {/* Grid titik + cahaya */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)",
          backgroundSize: "40px 40px",
          backgroundPosition: `0 ${f * 0.6}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 55%, ${C.blue}55, transparent 60%)`,
        }}
      />

      {/* Kicker */}
      <div
        style={{
          position: "absolute",
          top: height * 0.17,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          opacity: kickerIn,
          transform: `translateY(${(1 - kickerIn) * -30}px)`,
        }}
      >
        <div
          style={{
            border: `3px solid ${C.yellow}`,
            borderRadius: 40,
            padding: "10px 28px",
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 5,
            color: C.yellow,
            textTransform: "uppercase",
          }}
        >
          {kicker}
        </div>
      </div>

      <AbsoluteFill style={{ perspective: 1600 }}>
        <AbsoluteFill
          style={{
            transform: `rotateY(${camRot}deg) scale(${camScale})`,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* Beat A: pertanyaan */}
          <div
            style={{
              position: "absolute",
              display: "flex",
              gap: qSize * 0.28,
              perspective: 900,
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: qSize,
              lineHeight: 1,
              transform: `translateY(${-aOut * 240}px) scale(${1 - aOut * 0.25})`,
              opacity: 1 - aOut,
              filter: aOut > 0 ? `blur(${aOut * 10}px)` : undefined,
            }}
          >
            {words.map((w, i) => {
              const s = spring({
                frame: f - 4 - i * 7,
                fps,
                config: { damping: 13, stiffness: 140 },
              });
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    color: i === words.length - 1 ? C.yellow : C.white,
                    transformOrigin: "50% 100%",
                    transform: `translateY(${(1 - s) * 90}px) rotateX(${(1 - s) * -90}deg)`,
                    opacity: Math.min(1, s * 1.5),
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>

          {/* Perangkat 3D miring di belakang angka */}
          <div
            style={{
              position: "absolute",
              top: height / 2 + 40,
              width: 300,
              height: 540,
              borderRadius: 46,
              border: "3px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.04)",
              transform: `translateY(${(1 - bIn) * 200}px) rotateX(58deg) rotateZ(${-32 + f * 0.12}deg)`,
              opacity: bIn * 0.9,
              padding: 30,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ height: 120, borderRadius: 16, background: `${C.yellow}cc` }} />
            {[0.8, 0.6, 0.7, 0.5].map((w, i) => (
              <div
                key={i}
                style={{
                  height: 18,
                  width: `${w * 100}%`,
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.2)",
                }}
              />
            ))}
            <div style={{ height: 60, borderRadius: 30, background: `${C.green}cc`, marginTop: 20 }} />
          </div>

          {/* Beat B: angka */}
          <div
            style={{
              position: "absolute",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              perspective: 900,
              transform: `translateY(${(1 - bIn) * 260 - 40}px)`,
              opacity: bIn,
            }}
          >
            <div
              style={{
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: 250,
                lineHeight: 1,
                color: C.white,
                fontVariantNumeric: "tabular-nums",
                transform: `rotateX(${(1 - bIn) * -60}deg)`,
                textShadow: "0 30px 80px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              {String(count).padStart(2, "0")}
              <span style={{ color: C.yellow, fontSize: 150, marginLeft: 24 }}>
                {counterUnit}
              </span>
            </div>
            <div
              style={{
                fontFamily: BODY,
                fontWeight: 800,
                fontSize: 44,
                color: "rgba(255,255,255,0.75)",
                marginTop: 10,
                opacity: subIn,
                transform: `translateY(${(1 - subIn) * 20}px)`,
              }}
            >
              {counterSub}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
