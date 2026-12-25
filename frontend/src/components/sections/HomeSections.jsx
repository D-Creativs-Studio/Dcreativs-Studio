import { Services } from "@/components/sections/Services";
import { Portfolio } from "@/components/sections/Portfolio";
import { Team } from "@/components/sections/Team";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";

// Everything on the home page below the first two sections. HomePage loads it as a separate
// chunk (it brings in the GSAP scroll library), so the hero never waits for it.
export default function HomeSections() {
  return (
    <>
      <Services />
      <Portfolio />
      <Team />
      <Testimonials />
      <FAQ />
      <Contact />
    </>
  );
}
