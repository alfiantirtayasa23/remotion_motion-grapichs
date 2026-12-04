import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { TitleCard, titleCardSchema } from "./MotionGraphics/TitleCard";
import { LowerThird, lowerThirdSchema } from "./MotionGraphics/LowerThird";
import {
  getKineticTextDuration,
  KineticText,
  kineticTextSchema,
} from "./MotionGraphics/KineticText";
import { Showreel } from "./MotionGraphics/Showreel";
import {
  ArcaGenkPromo,
  arcaGenkDefaults,
  arcaGenkSchema,
} from "./ArcaGenk/ArcaGenkPromo";
import {
  ArcaGenkCinematic,
  arcaGenkCinematicDefaults,
  arcaGenkCinematicSchema,
  CINEMATIC_DURATION,
} from "./ArcaGenk/cinematic/ArcaGenkCinematic";
import {
  defaultKineticText,
  defaultLowerThird,
  defaultTitleCard,
  FPS,
  KINETIC_DURATION,
  LOWER_THIRD_DURATION,
  TITLE_CARD_DURATION,
} from "./MotionGraphics/defaults";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="ArcaGenk">
        {/* Versi sinematik (gaya referensi) — feed 4:5 */}
        <Composition
          id="ArcaGenkCinematic"
          component={ArcaGenkCinematic}
          schema={arcaGenkCinematicSchema}
          durationInFrames={CINEMATIC_DURATION}
          fps={30}
          width={1080}
          height={1350}
          defaultProps={{ ...arcaGenkCinematicDefaults, showCaptions: false }}
        />
        <Composition
          id="ArcaGenkCinematicStory"
          component={ArcaGenkCinematic}
          schema={arcaGenkCinematicSchema}
          durationInFrames={CINEMATIC_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={arcaGenkCinematicDefaults}
        />
        {/* Feed Instagram 4:5 */}
        <Composition
          id="ArcaGenkPromo"
          component={ArcaGenkPromo}
          schema={arcaGenkSchema}
          durationInFrames={450}
          fps={30}
          width={1080}
          height={1350}
          defaultProps={arcaGenkDefaults}
        />
        {/* Story / Reels 9:16 */}
        <Composition
          id="ArcaGenkPromoStory"
          component={ArcaGenkPromo}
          schema={arcaGenkSchema}
          durationInFrames={450}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={arcaGenkDefaults}
        />
      </Folder>
      <Folder name="MotionGraphics">
        <Composition
          id="TitleCard"
          component={TitleCard}
          schema={titleCardSchema}
          durationInFrames={TITLE_CARD_DURATION}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={defaultTitleCard}
        />
        <Composition
          id="LowerThird"
          component={LowerThird}
          schema={lowerThirdSchema}
          durationInFrames={LOWER_THIRD_DURATION}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={defaultLowerThird}
        />
        <Composition
          id="KineticText"
          component={KineticText}
          schema={kineticTextSchema}
          durationInFrames={KINETIC_DURATION}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={defaultKineticText}
          // Durasi menyesuaikan jumlah kata
          calculateMetadata={({ props }) => ({
            durationInFrames: getKineticTextDuration(
              props.text,
              props.framesPerWord,
            ),
          })}
        />
        <Composition
          id="Showreel"
          component={Showreel}
          durationInFrames={
            TITLE_CARD_DURATION + KINETIC_DURATION + LOWER_THIRD_DURATION
          }
          fps={FPS}
          width={1920}
          height={1080}
        />
      </Folder>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />
    </>
  );
};
