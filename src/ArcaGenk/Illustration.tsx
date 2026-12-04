import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BODY, C, DISPLAY, OUTLINE, sticker } from "./theme";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Elemen yang "pop" masuk lalu melayang pelan. */
const Pop: React.FC<{
  x: number;
  y: number;
  delay: number;
  rotate?: number;
  float?: number;
  seed?: number;
  spin?: number;
  children: React.ReactNode;
}> = ({ x, y, delay, rotate = 0, float = 8, seed = 0, spin = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - delay,
    fps,
    config: { damping: 9, stiffness: 170 },
  });
  const t = Math.max(0, frame - delay);
  const dy = Math.sin(t / 22 + seed) * float;
  const dr = Math.sin(t / 30 + seed * 2) * 3 + t * spin;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) translateY(${dy}px) scale(${s}) rotate(${rotate + dr + (1 - s) * -60}deg)`,
      }}
    >
      {children}
    </div>
  );
};

const Circle: React.FC<{
  r: number;
  color: string;
  children?: React.ReactNode;
}> = ({ r, color, children }) => (
  <div
    style={{
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: color,
      border: `${OUTLINE}px solid ${C.navy}`,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

const Sparkle: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path
      d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z"
      fill={C.yellow}
      stroke={C.navy}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </svg>
);

const Star: React.FC = () => (
  <svg width={120} height={115} viewBox="0 0 120 115">
    <path
      d="M60 6 L75 42 L114 45 L84 70 L94 109 L60 88 L26 109 L36 70 L6 45 L45 42Z"
      fill={C.green}
      stroke={C.navy}
      strokeWidth={6}
      strokeLinejoin="round"
    />
  </svg>
);

const Rocket: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 110 110">
    <g stroke={C.navy} strokeWidth={5} strokeLinejoin="round">
      <path d="M30 62 L14 70 L30 80Z" fill={C.pink} />
      <path d="M48 80 L40 96 L30 80Z" fill={C.yellow} />
      <path
        d="M30 80 C40 50 60 25 95 15 C88 50 64 70 30 80Z"
        fill={C.white}
      />
      <circle cx={68} cy={42} r={9} fill={C.blue} />
    </g>
  </svg>
);

const Cart: React.FC = () => (
  <svg width={70} height={64} viewBox="0 0 70 64" fill="none">
    <g stroke={C.navy} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6 H14 L22 40 H56 L64 16 H18" />
    </g>
    <circle cx={26} cy={54} r={6} fill={C.navy} />
    <circle cx={52} cy={54} r={6} fill={C.navy} />
  </svg>
);

const Bulb: React.FC = () => (
  <svg width={60} height={70} viewBox="0 0 60 70">
    <g stroke={C.navy} strokeWidth={4} strokeLinejoin="round">
      <path
        d="M30 4 C14 4 6 16 6 27 C6 38 14 42 18 50 H42 C46 42 54 38 54 27 C54 16 46 4 30 4Z"
        fill={C.yellow}
      />
      <rect x={18} y={50} width={24} height={12} rx={3} fill={C.navy} />
    </g>
  </svg>
);

const Heart: React.FC = () => (
  <svg width={56} height={50} viewBox="0 0 56 50">
    <path
      d="M28 46 C10 34 4 24 4 15 C4 8 10 3 17 3 C22 3 26 6 28 10 C30 6 34 3 39 3 C46 3 52 8 52 15 C52 24 46 34 28 46Z"
      fill={C.white}
      stroke={C.navy}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  </svg>
);

const Cursor: React.FC = () => (
  <svg width={70} height={90} viewBox="0 0 70 90">
    <path
      d="M6 4 L6 72 L24 56 L38 86 L52 80 L38 50 L62 48Z"
      fill={C.navy}
      stroke={C.white}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </svg>
);

/** Ilustrasi laptop + dekorasi. Waktu relatif terhadap awal Sequence. */
export const Illustration: React.FC<{
  badgeTop: string;
  badgeBottom: string;
  /** Frame (lokal) saat badge GRATIS disorot di finale. */
  badgeBoostAt?: number;
}> = ({ badgeTop, badgeBottom, badgeBoostAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sorotan badge: membesar memantul lalu turun sedikit
  const b1 = badgeBoostAt === undefined ? 0 : spring({ frame: frame - badgeBoostAt, fps, config: { damping: 7, stiffness: 160 } });
  const b2 = badgeBoostAt === undefined ? 0 : spring({ frame: frame - badgeBoostAt - 30, fps, config: { damping: 14 } });
  const badgeBoost = 1 + 0.38 * b1 - 0.3 * b2;
  const badgeWiggle = b1 > 0.01 && b2 < 0.99 ? Math.sin((frame - (badgeBoostAt ?? 0)) / 2.2) * 6 * (1 - b2) : 0;

  const blob = spring({ frame, fps, config: { damping: 14 } });
  const laptop = spring({ frame: frame - 8, fps, config: { damping: 13 } });

  const grow = (delay: number, dur = 14) =>
    interpolate(frame, [delay, delay + dur], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });

  // Kursor bergerak ke tombol lalu klik
  const cursorMove = interpolate(frame, [60, 95], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const cx = interpolate(cursorMove, [0, 1], [1000, 486]);
  const cy = interpolate(cursorMove, [0, 1], [1050, 798]);
  const click = interpolate(frame, [96, 100, 106], [1, 0.85, 1], clamp);
  const ripple = interpolate(frame, [98, 120], [0, 1], clamp);
  // Setelah klik, kursor bergeser ke gambar (seperti poster)
  const cursorBack = interpolate(frame, [125, 150], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const cursorX = interpolate(cursorBack, [0, 1], [cx, 770]);
  const cursorY = interpolate(cursorBack, [0, 1], [cy, 815]);
  const cursorIn = interpolate(frame, [55, 65], [0, 1], clamp);

  const chartBar = (delay: number, h: number) => {
    const loop = frame > 120 ? Math.sin((frame - 120) / 18 + h) * 6 : 0;
    return spring({ frame: frame - delay, fps, config: { damping: 12 } }) * h + loop;
  };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Elips biru */}
      <div
        style={{
          position: "absolute",
          left: 640 - 475,
          top: 800 - 235,
          width: 950,
          height: 470,
          borderRadius: "50%",
          background: C.blue,
          transform: `scale(${blob})`,
        }}
      />

      {/* Dekorasi kiri */}
      <Pop x={192} y={618} delay={18} seed={1}>
        <Circle r={50} color={C.yellow} />
      </Pop>
      <Pop x={257} y={705} delay={24} seed={2}>
        <Circle r={65} color={C.yellow}>
          <Cart />
        </Circle>
      </Pop>
      <Pop x={348} y={590} delay={30} seed={3}>
        <Circle r={30} color={C.yellow}>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 24, color: C.navy }}>
            Rp
          </span>
        </Circle>
      </Pop>
      <Pop x={503} y={580} delay={36} seed={4}>
        <Bulb />
      </Pop>
      <Pop x={630} y={578} delay={40} seed={5} float={4}>
        <Sparkle size={36} />
      </Pop>
      <Pop x={770} y={578} delay={44} rotate={8} seed={6}>
        <div
          style={{
            ...sticker(C.green, 14, 4),
            padding: "4px 22px",
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 28,
            color: C.navy,
          }}
        >
          {"</>"}
        </div>
      </Pop>
      <Pop x={188} y={826} delay={50} rotate={-10} seed={7} float={14}>
        <Rocket />
      </Pop>
      <Pop x={282} y={915} delay={56} rotate={-8} seed={8}>
        <Star />
      </Pop>
      <Pop x={160} y={972} delay={60} seed={9}>
        <Circle r={16} color={C.pink} />
      </Pop>
      <Pop x={268} y={1010} delay={64} seed={10} float={4}>
        <Sparkle size={34} />
      </Pop>

      {/* Laptop */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1280,
          height: 1600,
          transform: `translateY(${(1 - laptop) * 500}px)`,
          opacity: Math.min(1, laptop * 2),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 385,
            top: 605,
            width: 510,
            height: 360,
            background: C.navy,
            borderRadius: 22,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 20,
              right: 20,
              bottom: 20,
              background: C.white,
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            {/* Header browser */}
            <div
              style={{
                height: 40,
                background: C.yellow,
                display: "flex",
                alignItems: "center",
                gap: 10,
                paddingLeft: 18,
                transform: `scaleX(${grow(18)})`,
                transformOrigin: "left",
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{ width: 12, height: 12, borderRadius: 6, background: C.navy }}
                />
              ))}
            </div>
            {/* Bar teks */}
            <div
              style={{
                position: "absolute",
                left: 30,
                top: 70,
                width: 200 * grow(26),
                height: 20,
                borderRadius: 6,
                background: C.blue,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 30,
                top: 103,
                width: 160 * grow(30),
                height: 10,
                borderRadius: 5,
                background: C.lavender,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 30,
                top: 125,
                width: 180 * grow(34),
                height: 10,
                borderRadius: 5,
                background: C.lavender,
              }}
            />
            {/* Tombol */}
            <div
              style={{
                position: "absolute",
                left: 30,
                top: 155,
                width: 102,
                height: 36,
                borderRadius: 18,
                background: C.pink,
                border: `4px solid ${C.navy}`,
                boxSizing: "border-box",
                transform: `scale(${spring({ frame: frame - 38, fps, config: { damping: 10 } }) * click})`,
              }}
            />
            {/* Gambar */}
            <div
              style={{
                position: "absolute",
                left: 270,
                top: 65,
                width: 168,
                height: 128,
                borderRadius: 10,
                background: C.yellow,
                border: `4px solid ${C.navy}`,
                boxSizing: "border-box",
                overflow: "hidden",
                transform: `scale(${spring({ frame: frame - 30, fps, config: { damping: 12 } })})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  top: 18 + (1 - grow(44, 20)) * 60,
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  background: C.white,
                }}
              />
              <svg
                width={168}
                height={128}
                style={{
                  position: "absolute",
                  left: -4,
                  top: (1 - grow(40, 16)) * 80,
                }}
              >
                <path d="M0 128 L55 72 L95 112 L125 82 L168 125 L168 128Z" fill={C.green} />
              </svg>
            </div>
            {/* Kartu kecil */}
            {[C.pink, C.blue, C.green].map((col, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 30 + i * 143,
                  top: 222,
                  width: 125,
                  height: 75,
                  borderRadius: 10,
                  background: C.cream,
                  border: `3px solid ${C.navy}`,
                  boxSizing: "border-box",
                  transform: `translateY(${(1 - grow(46 + i * 5)) * 120}px)`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 16,
                    top: 14,
                    width: 42,
                    height: 28,
                    borderRadius: 6,
                    background: col,
                  }}
                />
              </div>
            ))}
            {/* Ripple klik */}
            <div
              style={{
                position: "absolute",
                left: 81 - 60 * ripple,
                top: 173 - 60 * ripple,
                width: 120 * ripple,
                height: 120 * ripple,
                borderRadius: "50%",
                border: `4px solid ${C.pink}`,
                opacity: ripple > 0 ? 1 - ripple : 0,
              }}
            />
          </div>
        </div>
        {/* Alas laptop */}
        <svg
          width={580}
          height={50}
          style={{ position: "absolute", left: 350, top: 960 }}
        >
          <path
            d="M3 3 H577 L548 45 H32Z"
            fill={C.lavender}
            stroke={C.navy}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* HP */}
      <Pop x={872} y={905} delay={70} rotate={10} seed={11} float={5}>
        <div
          style={{
            ...sticker(C.pink, 16, 0),
            width: 75,
            height: 125,
            padding: "16px 10px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ height: 14, borderRadius: 4, background: C.white }} />
          <div style={{ height: 22, borderRadius: 4, background: C.yellow }} />
        </div>
      </Pop>

      {/* Dekorasi kanan */}
      <Pop x={1043} y={775} delay={76} rotate={8} seed={12}>
        <div
          style={{
            ...sticker(C.white, 18, 0),
            width: 175,
            height: 140,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 14,
            paddingBottom: 22,
          }}
        >
          {[
            [C.pink, 32, 84],
            [C.blue, 58, 90],
            [C.green, 84, 96],
          ].map(([col, h, d], i) => (
            <div
              key={i}
              style={{
                width: 26,
                height: Math.max(0, chartBar(d as number, h as number)),
                background: col as string,
                borderRadius: 4,
              }}
            />
          ))}
        </div>
      </Pop>
      <Pop x={995} y={895} delay={84} seed={13}>
        <Circle r={55} color={C.pink}>
          <div style={{ transform: `scale(${1 + Math.max(0, Math.sin(frame / 6)) * 0.12})` }}>
            <Heart />
          </div>
        </Circle>
      </Pop>
      <Pop x={1105} y={908} delay={88} seed={14}>
        <Circle r={32} color={C.green}>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 30, color: C.navy }}>
            %
          </span>
        </Circle>
      </Pop>
      <Pop x={1090} y={995} delay={92} seed={15}>
        <Circle r={42} color={C.pink} />
      </Pop>

      {/* Badge GRATIS konsultasi */}
      <Pop x={1098} y={612} delay={100} rotate={10} seed={16} float={6}>
        <div
          style={{
            transform: `scale(${(1 + Math.max(0, Math.sin((frame - 100) / 8)) * 0.05) * badgeBoost}) rotate(${badgeWiggle}deg)`,
          }}
        >
          <Circle r={105} color={C.pink}>
            <div
              style={{
                textAlign: "center",
                color: C.navy,
                lineHeight: 1.05,
              }}
            >
              <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 38 }}>
                {badgeTop}
              </div>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 28 }}>
                {badgeBottom}
              </div>
            </div>
          </Circle>
        </div>
      </Pop>

      {/* Kursor */}
      <div
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          opacity: cursorIn,
          transform: `scale(${click})`,
          transformOrigin: "top left",
        }}
      >
        <Cursor />
      </div>
    </div>
  );
};
