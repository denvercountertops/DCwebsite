import { Deals } from "@/components/site/deals"
import { CtaBand, PageHero } from "@/components/site/hero"

export default function DealsPage() {
  return (
    <>
      <PageHero
        eyebrow="Slab Clearance"
        title="Premium Slabs. Clearance Prices."
        intro="Big savings on select granite, quartz, and quartzite slabs."
        image="/images/marble.jpg"
      />
      <Deals />
      <CtaBand />
    </>
  )
}
