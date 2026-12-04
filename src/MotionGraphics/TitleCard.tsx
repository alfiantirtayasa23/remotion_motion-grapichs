import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

export const titleCardSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  accentColor: zColor(),
  backgroundFrom: zColor(),
  backgroundTo: zColor(),
  textColor: zColor(),
});

export type TitleCardProps = z.infer<typeof titleCardSchema>;

const FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

export const TitleCard: React.FC<TitleCardProps> = ({
  title,
  subtitle,
  accentColor,
  backgroundFrom,
  backgroundTo,
  textColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Fase keluar: 20 frame terakhir
  const exit = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    },
  );

  // Garis aksen yang memanjang
  const lineProgress = spring({ frame, fps, config: { damping: 200 } });

  // Latar perlahan berputar
  const bgAngle = interpolate(frame, [0, durationInFrames], [120, 160]);

  // Lingkaran dekoratif
  const ringScale = spring({
    frame: frame - 5,
    fps,
    config: { damping: 15, mass: 1.2 },
  });

  const subtitleIn = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${bgAngle}deg, ${backgroundFrom}, ${backgroundTo})`,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      {/* Ring dekoratif */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 700 + i * 260,
            height: 700 + i * 260,
            borderRadius: "50%",
            border: `2px solid ${accentColor}`,
            opacity: (0.35 - i * 0.1) * (1 - exit),
            transform: `scale(${ringScale}) rotate(${frame * (i + 1) * 0.3}deg)`,
            borderStyle: i === 1 ? "dashed" : "solid",
          }}
        />
      ))}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${exit * -80}px)`,
          opacity: 1 - exit,
        }}
      >
        {/* Judul: tiap huruf naik dengan spring */}
        <h1
          style={{
            margin: 0,
            fontSize: 150,
            fontWeight: 900,
            letterSpacing: -4,
            color: textColor,
            display: "flex",
            overflow: "hidden",
            paddingBottom: 10,
          }}
        >
          {title.split("").map((char, i) => {
            const s = spring({
              frame: frame - 8 - i * 2,
              fps,
              config: { damping: 14, stiffness: 120 },
            });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  transform: `translateY(${(1 - s) * 180}px) rotate(${(1 - s) * 12}deg)`,
                }}
              >
                {char}
              </span>
            );
          })}
        </h1>

        <div
          style={{
            height: 8,
            width: 520 * lineProgress,
            background: accentColor,
            borderRadius: 4,
            margin: "24px 0 32px",
            boxShadow: `0 0 30px ${accentColor}`,
          }}
        />

        <div
          style={{
            fontSize: 44,
            fontWeight: 500,
            letterSpacing: interpolate(subtitleIn, [0, 1], [30, 10]),
            textTransform: "uppercase",
            color: textColor,
            opacity: subtitleIn * 0.85,
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
