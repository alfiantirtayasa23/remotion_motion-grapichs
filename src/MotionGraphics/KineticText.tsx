import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

export const kineticTextSchema = z.object({
  text: z.string(),
  framesPerWord: z.number().int().min(4).max(60),
  colors: z.array(zColor()).min(1),
  textColor: zColor(),
});

export type KineticTextProps = z.infer<typeof kineticTextSchema>;

const FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

const Word: React.FC<{
  word: string;
  index: number;
  textColor: string;
}> = ({ word, index, textColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 10, stiffness: 180 } });

  // Variasi gerak per kata supaya tidak monoton
  const variant = index % 3;
  const rotate = variant === 0 ? (1 - pop) * -20 : variant === 1 ? (1 - pop) * 15 : 0;
  const translateY = variant === 2 ? (1 - pop) * 200 : 0;
  const scale = variant === 2 ? 1 : interpolate(pop, [0, 1], [2.2, 1]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: Math.min(260, 1500 / Math.max(word.length, 3)),
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: -6,
          color: textColor,
          opacity: Math.min(1, pop * 1.5),
          transform: `translateY(${translateY}px) scale(${scale}) rotate(${rotate}deg)`,
          textShadow: "0 20px 60px rgba(0,0,0,0.35)",
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

export const KineticText: React.FC<KineticTextProps> = ({
  text,
  framesPerWord,
  colors,
  textColor,
}) => {
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <AbsoluteFill>
      {words.map((word, i) => (
        <Sequence
          key={i}
          from={i * framesPerWord}
          durationInFrames={framesPerWord}
          layout="none"
        >
          <AbsoluteFill style={{ backgroundColor: colors[i % colors.length] }}>
            <Word word={word} index={i} textColor={textColor} />
          </AbsoluteFill>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const getKineticTextDuration = (text: string, framesPerWord: number) =>
  Math.max(1, text.split(/\s+/).filter(Boolean).length) * framesPerWord;
