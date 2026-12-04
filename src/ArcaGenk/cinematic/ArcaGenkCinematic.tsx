import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { ArcaGenkPromo, arcaGenkDefaults, arcaGenkSchema } from "../ArcaGenkPromo";
import { C } from "../theme";
import { BlurLayer, prog } from "./helpers";
import { SceneHook } from "./SceneHook";
import { SceneOrders } from "./SceneOrders";
import { SceneSentenceCard } from "./SceneSentenceCard";
import { SceneServices } from "./SceneServices";
import { captionSchema, DEFAULT_SCRIPT, Voiceover } from "./Voiceover";
import { Sfx } from "./Sfx";

export const arcaGenkCinematicSchema = arcaGenkSchema.extend({
  hookKicker: z.string(),
  hookQuestion: z.string(),
  counterTo: z.number().int().min(1).max(99),
  counterUnit: z.string(),
  counterSub: z.string(),
  dashboardLabel: z.string(),
  ordersLabel: z.string(),
  ordersCount: z.number().int().min(1),
  sentenceTop: z.string(),
  sentencePill: z.string(),
  sentenceBottom: z.string(),
  cardUrl: z.string(),
  cardTitle: z.string(),
  cardHighlight: z.string(),
  buttonIdle: z.string(),
  buttonDone: z.string(),
  servicesKicker: z.string(),
  servicesHeading: z.string(),
  servicesHighlight: z.string(),
  /** File di folder public/, mis. "audio/voiceover.mp3". Kosongkan jika belum ada. */
  voiceover: z.string(),
  voiceoverVolume: z.number().min(0).max(2),
  /** Musik latar opsional di public/, mis. "audio/music.mp3". */
  music: z.string(),
  musicVolume: z.number().min(0).max(1),
  /** Volume sound effect (0 = mati). */
  sfxVolume: z.number().min(0).max(2),
  showCaptions: z.boolean(),
  captions: z.array(captionSchema),
});

export type ArcaGenkCinematicProps = z.infer<typeof arcaGenkCinematicSchema>;

// Timeline global (30 fps)
const T = {
  hook: [0, 112],
  whipV: [100, 112],
  orders: [100, 180],
  portal: [160, 178],
  card: [160, 332],
  whipH: [318, 332],
  services: [318, 437],
  crane: [417, 437],
  poster: [417, 600],
} as const;

export const CINEMATIC_DURATION = 600;

/** Kurva blur: puncak di tengah transisi. */
const bell = (p: number) => Math.sin(Math.PI * p);

export const ArcaGenkCinematic: React.FC<ArcaGenkCinematicProps> = (props) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const whipEase = Easing.bezier(0.8, 0, 0.2, 1);

  const v = prog(f, T.whipV[0], T.whipV[1], whipEase);
  const portal = prog(f, T.portal[0], T.portal[1], Easing.in(Easing.cubic));
  const h = prog(f, T.whipH[0], T.whipH[1], whipEase);
  const crane = prog(f, T.crane[0], T.crane[1]);

  const pillY = H * 0.84;
  const portalR = portal * Math.hypot(W, H) * 1.05;

  const seq = (k: keyof typeof T) => ({
    from: T[k][0],
    durationInFrames: T[k][1] - T[k][0],
  });

  return (
    <AbsoluteFill style={{ background: C.navy }}>
      {/* 6. Poster (end card) — di belakang scene layanan */}
      <Sequence {...seq("poster")}>
        <AbsoluteFill
          style={{
            perspective: 1400,
            opacity: Math.min(1, crane * 1.5),
          }}
        >
          <AbsoluteFill
            style={{
              transform: `translateY(${-(1 - crane) * H * 0.3}px) rotateX(${-(1 - crane) * 22}deg) scale(${1.15 - 0.15 * crane})`,
            }}
          >
            {/* Mulai dari frame ke-360 poster agar sudah tersusun lengkap */}
            <Sequence from={-360}>
              <ArcaGenkPromo {...props} fadeOut={false} />
            </Sequence>
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* 5. Layanan */}
      <Sequence {...seq("services")}>
        <BlurLayer
          id="mb-services"
          blurX={bell(h) * 60}
          blurY={bell(crane) * 25}
          style={{
            transform: `translateX(${W * (1 - h)}px) perspective(1400px) translateY(${crane * H * 0.45}px) rotateX(${crane * 35}deg) scale(${1 - crane * 0.3})`,
            opacity: 1 - crane,
          }}
        >
          <SceneServices
            kicker={props.servicesKicker}
            heading={props.servicesHeading}
            headingHighlight={props.servicesHighlight}
            services={props.services}
          />
        </BlurLayer>
      </Sequence>

      {/* 2. Dashboard pesanan */}
      <Sequence {...seq("orders")}>
        <BlurLayer
          id="mb-orders"
          blurY={bell(v) * 45}
          style={{
            transform: `translateY(${H * (1 - v)}px) scale(${1 + portal * 0.15})`,
          }}
        >
          <SceneOrders
            label={props.dashboardLabel}
            ordersLabel={props.ordersLabel}
            ordersCount={props.ordersCount}
            pillY={pillY}
          />
        </BlurLayer>
      </Sequence>

      {/* 3+4. Kalimat -> kartu (muncul lewat portal melingkar) */}
      <Sequence {...seq("card")}>
        <BlurLayer
          id="mb-card"
          blurX={bell(h) * 60}
          style={{
            transform: `translateX(${-W * h}px)`,
            clipPath: portal < 1 ? `circle(${portalR}px at ${W / 2}px ${pillY}px)` : undefined,
          }}
        >
          <SceneSentenceCard
            sentenceTop={props.sentenceTop}
            sentencePill={props.sentencePill}
            sentenceBottom={props.sentenceBottom}
            cardUrl={props.cardUrl}
            cardTitle={props.cardTitle}
            cardHighlight={props.cardHighlight}
            buttonIdle={props.buttonIdle}
            buttonDone={props.buttonDone}
          />
        </BlurLayer>
      </Sequence>

      {/* 1. Hook */}
      <Sequence {...seq("hook")}>
        <BlurLayer
          id="mb-hook"
          blurY={bell(v) * 45}
          style={{ transform: `translateY(${-H * v}px)` }}
        >
          <SceneHook
            kicker={props.hookKicker}
            question={props.hookQuestion}
            counterTo={props.counterTo}
            counterUnit={props.counterUnit}
            counterSub={props.counterSub}
          />
        </BlurLayer>
      </Sequence>

      {/* Voice over, musik & caption (paling atas) */}
      <Voiceover
        voiceover={props.voiceover}
        voiceoverVolume={props.voiceoverVolume}
        music={props.music}
        musicVolume={props.musicVolume}
        showCaptions={props.showCaptions}
        captions={props.captions}
      />
      <Sfx volume={props.sfxVolume} counterTo={props.counterTo} />
    </AbsoluteFill>
  );
};

export const arcaGenkCinematicDefaults: ArcaGenkCinematicProps = {
  ...arcaGenkDefaults,
  hookKicker: "Arca Genk Website",
  hookQuestion: "Punya Usaha?",
  counterTo: 24,
  counterUnit: "JAM",
  counterSub: "tokomu tetap buka. Tanpa libur.",
  dashboardLabel: "DASHBOARD TOKO ONLINE",
  ordersLabel: "PESANAN BARU HARI INI",
  ordersCount: 12,
  sentenceTop: "Pelanggan mencari usahamu",
  sentencePill: "di Google",
  sentenceBottom: "setiap hari.",
  cardUrl: "usahamu.com",
  cardTitle: "Website kamu",
  cardHighlight: "siap online.",
  buttonIdle: "Publish Website",
  buttonDone: "Online",
  servicesKicker: "LAYANAN KAMI",
  servicesHeading: "Pilih",
  servicesHighlight: "websitemu!",
  voiceover: "audio/voiceover.mp3",
  voiceoverVolume: 1,
  music: "",
  musicVolume: 0.25,
  sfxVolume: 1,
  showCaptions: true,
  captions: DEFAULT_SCRIPT,
};
