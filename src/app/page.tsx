import { SceneHero } from "@/components/scenes/SceneHero";
import { SceneHorizon } from "@/components/scenes/SceneHorizon";
import { SceneBeauty } from "@/components/scenes/SceneBeauty";
import { SceneExplore } from "@/components/scenes/SceneExplore";
import { SceneExperiences } from "@/components/scenes/SceneExperiences";
import { SceneHospitality } from "@/components/scenes/SceneHospitality";
import { SceneStories } from "@/components/scenes/SceneStories";
import { SceneCulture } from "@/components/scenes/SceneCulture";
import { SceneJourney } from "@/components/scenes/SceneJourney";
import { SceneGateway } from "@/components/scenes/SceneGateway";
import { Footer } from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <SceneHero />
      <SceneHorizon />
      <SceneBeauty />
      <SceneExplore />
      <SceneExperiences />
      <SceneHospitality />
      <SceneStories />
      <SceneCulture />
      <SceneJourney />
      <SceneGateway />
      <Footer />
    </>
  );
}
