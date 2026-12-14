import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import {
  DemoShowcase,
  Faq,
  Features,
  FinalCta,
  Hero,
  HowItWorks,
  TemplateShowcase,
} from "@/components/home/HomeSections";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <>
      <SiteHeader user={user} />
      <main>
        <Hero />
        <TemplateShowcase />
        <Features />
        <DemoShowcase />
        <HowItWorks />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
