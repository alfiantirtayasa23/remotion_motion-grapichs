import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { TitleCard } from "./TitleCard";
import { KineticText } from "./KineticText";
import { LowerThird } from "./LowerThird";
import {
  defaultKineticText,
  defaultLowerThird,
  defaultTitleCard,
  KINETIC_DURATION,
  LOWER_THIRD_DURATION,
  TITLE_CARD_DURATION,
} from "./defaults";

// Menggabungkan semua template menjadi satu video demo
export const Showreel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Series>
        <Series.Sequence durationInFrames={TITLE_CARD_DURATION}>
          <TitleCard {...defaultTitleCard} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={KINETIC_DURATION}>
          <KineticText {...defaultKineticText} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={LOWER_THIRD_DURATION}>
          <LowerThird {...defaultLowerThird} showPreviewBackground />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
