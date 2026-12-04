import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const C = {
  cream: "#FDF3DE",
  navy: "#16213B",
  blue: "#2F5BFF",
  pink: "#FF5C8A",
  yellow: "#FFC72C",
  green: "#2ED89E",
  lavender: "#C9D3FF",
  white: "#FFFFFF",
};

export const DISPLAY = "Fredoka";
export const BODY = "Nunito";

// Font disimpan lokal di public/fonts agar render tidak butuh internet.
// loadFont() otomatis menahan render sampai font siap.
const fonts: [string, string, string][] = [
  [DISPLAY, "fonts/fredoka-latin-600-normal.woff2", "600"],
  [DISPLAY, "fonts/fredoka-latin-700-normal.woff2", "700"],
  [BODY, "fonts/nunito-latin-600-normal.woff2", "600"],
  [BODY, "fonts/nunito-latin-800-normal.woff2", "800"],
];
for (const [family, file, weight] of fonts) {
  loadFont({ family, url: staticFile(file), weight, format: "woff2" });
}

export const OUTLINE = 5;

/** Gaya "sticker": garis tebal navy + bayangan keras. */
export const sticker = (
  bg: string,
  radius = 26,
  shadow = 8,
): React.CSSProperties => ({
  background: bg,
  border: `${OUTLINE}px solid ${C.navy}`,
  borderRadius: radius,
  boxShadow: `${shadow * 0.6}px ${shadow}px 0 ${C.navy}`,
  boxSizing: "border-box",
});
