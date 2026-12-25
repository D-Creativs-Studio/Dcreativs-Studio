import { BackgroundPaths } from "@/components/ui/background-paths";
import { HeroBlockTitle } from "@/components/ui/hero-block-title";

// Also rendered to HTML at build time (scripts/build-seo.mjs), so the headline shows before React loads
export function HomeHero() {
  return (
    <BackgroundPaths
      title={<HeroBlockTitle top="Built To Be" bottom="Noticed." />}
      subtitle="We turn ideas into brands, websites and experiences people remember, then help your business grow through content, strategy and smart automations."
    />
  );
}
