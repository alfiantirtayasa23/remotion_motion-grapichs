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

export const lowerThirdSchema = z.object({
  name: z.string(),
  role: z.string(),
  accentColor: zColor(),
  panelColor: zColor(),
  textColor: zColor(),
  /** Tampilkan latar contoh. Matikan untuk render transparan (ProRes 4444 / WebM). */
  showPreviewBackground: z.boolean(),
});

export type LowerThirdProps = z.infer<typeof lowerThirdSchema>;

const FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

export const LowerThird: React.FC<LowerThirdProps> = ({
  name,
  role,
  accentColor,
  panelColor,
  textColor,
  showPreviewBackground,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterAccent = spring({ frame, fps, config: { damping: 200 } });
  const enterPanel = spring({
    frame: frame - 6,
    fps,
    config: { damping: 200 },
  });
  const enterRole = spring({
    frame: frame - 14,
    fps,
    config: { damping: 200 },
  });

  const exit = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    },
  );

  const panelWidth = 760;

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        background: showPreviewBackground
          ? "linear-gradient(135deg, #2b3a55, #11151f)"
          : "transparent",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 120,
          bottom: 140,
          display: "flex",
          alignItems: "stretch",
          transform: `translateX(${exit * -200}px)`,
          opacity: 1 - exit,
        }}
      >
        {/* Bar aksen vertikal */}
        <div
          style={{
            width: 14,
            background: accentColor,
            transform: `scaleY(${enterAccent})`,
            transformOrigin: "bottom",
            borderRadius: 3,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Panel nama */}
          <div
            style={{
              overflow: "hidden",
              width: panelWidth * enterPanel,
            }}
          >
            <div
              style={{
                width: panelWidth,
                background: panelColor,
                padding: "22px 36px",
                boxSizing: "border-box",
                fontSize: 64,
                fontWeight: 800,
                color: textColor,
                whiteSpace: "nowrap",
              }}
            >
              {name}
            </div>
          </div>

          {/* Panel jabatan */}
          <div style={{ overflow: "hidden" }}>
            <div
              style={{
                display: "inline-block",
                background: accentColor,
                padding: "10px 36px",
                fontSize: 32,
                fontWeight: 600,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: panelColor,
                transform: `translateY(${(1 - enterRole) * -100}%)`,
              }}
            >
              {role}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
