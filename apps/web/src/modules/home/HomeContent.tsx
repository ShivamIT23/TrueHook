import { ArchitectureSection } from "./ArchitectureSection";
import { ComplicationsComparison } from "./ComplicationsComparison";
import { CtaSection } from "./CtaSection";
import { FeaturesSection } from "./FeaturesSection";
import { HeroSection } from "./HeroSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { InteractiveDemoSection } from "./InteractiveDemoSection";
import { PricingSection } from "./PricingSection";

export function HomeContent() {
  return (
    <div className="flex flex-col w-full">
      <HeroSection />
      <ComplicationsComparison />
      <HowItWorksSection />
      <FeaturesSection />
      <InteractiveDemoSection />
      <ArchitectureSection />
      <PricingSection />
      <CtaSection />
    </div>
  );
}
