import { CosmicBackground } from "@/components/yyw/cosmic-background"
import { SiteHeader } from "@/components/yyw/site-header"
import { Hero } from "@/components/yyw/hero"
import { Intro } from "@/components/yyw/intro"
import { JoinUs } from "@/components/yyw/join-us"
import { EliteHall } from "@/components/yyw/elite-hall"
import { AvatarGallery } from "@/components/yyw/avatar-gallery"
import { Timeline } from "@/components/yyw/timeline"
import { Contact } from "@/components/yyw/contact"

export default function Page() {
  return (
    <>
      <CosmicBackground />
      <SiteHeader />
      <main className="relative">
        <Hero />
        <Intro />
        <JoinUs />
        <EliteHall />
        <AvatarGallery />
        <Timeline />
        <Contact />
      </main>
    </>
  )
}
