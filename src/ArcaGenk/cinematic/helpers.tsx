import React from "react";
import { Easing, interpolate } from "remotion";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Easing "kamera" yang halus di awal dan akhir. */
export const camEase = Easing.bezier(0.7, 0, 0.3, 1);

/** Progres 0..1 antara frame a dan b. */
export const prog = (
  frame: number,
  a: number,
  b: number,
  easing: (t: number) => number = camEase,
) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Layer dengan motion blur terarah (SVG feGaussianBlur),
 * dipakai untuk whip-pan.
 */
export const BlurLayer: React.FC<{
  id: string;
  blurX?: number;
  blurY?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ id, blurX = 0, blurY = 0, style, children }) => {
  const active = blurX > 0.3 || blurY > 0.3;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        filter: active ? `url(#${id})` : undefined,
        ...style,
      }}
    >
      {active ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${blurX} ${blurY}`} />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
};

/** Angka dengan pemisah ribuan gaya Indonesia. */
export const formatId = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
