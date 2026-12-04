import type { TitleCardProps } from "./TitleCard";
import type { LowerThirdProps } from "./LowerThird";
import { getKineticTextDuration, type KineticTextProps } from "./KineticText";

export const FPS = 30;

export const defaultTitleCard: TitleCardProps = {
  title: "MOTION",
  subtitle: "Graphics with Remotion",
  accentColor: "#ff4d6d",
  backgroundFrom: "#0f0c29",
  backgroundTo: "#302b63",
  textColor: "#ffffff",
};

export const defaultLowerThird: LowerThirdProps = {
  name: "Nama Kamu",
  role: "Motion Designer",
  accentColor: "#ffd166",
  panelColor: "#111827",
  textColor: "#ffffff",
  showPreviewBackground: true,
};

export const defaultKineticText: KineticTextProps = {
  text: "Bikin video pakai kode itu seru banget",
  framesPerWord: 12,
  colors: ["#ff4d6d", "#4361ee", "#06d6a0", "#ffd166", "#7209b7"],
  textColor: "#ffffff",
};

export const TITLE_CARD_DURATION = 120;
export const LOWER_THIRD_DURATION = 150;
export const KINETIC_DURATION = getKineticTextDuration(
  defaultKineticText.text,
  defaultKineticText.framesPerWord,
);
