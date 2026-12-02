import { SEO } from "@/components/common/SEO";
import { BackgroundPaths } from "@/components/ui/background-paths";
import { HeroBlockTitle } from "@/components/ui/hero-block-title";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { Portfolio } from "@/components/sections/Portfolio";
import { Team } from "@/components/sections/Team";
import { Contact } from "@/components/sections/Contact";
import { FAQ } from "@/components/sections/FAQ";
import { Testimonials } from "@/components/sections/Testimonials";

export function HomePage() {
  return (
    <>
      <SEO
        title="Digital Experience & Brand Innovation"
        description="D'Creativs Studio crafts bespoke digital experiences, high-performance web platforms, 3D motion graphics, and scalable brand identity systems that captivate and convert."
      />
      <BackgroundPaths 
        title={<HeroBlockTitle top="Built To Be" bottom="Noticed." />}
        subtitle="We are a creative technology studio. We design brands, build websites and apps, and create 3D, motion and smart automations that help businesses stand out and grow."
      />
      <About />
      <Services />
      <Portfolio />
      <Team />
      <Testimonials />
      <FAQ />
      <Contact />
    </>
  );
}

