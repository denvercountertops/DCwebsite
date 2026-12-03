import { Faq } from "@/components/site/faq"
import { CtaBand, PageHero } from "@/components/site/hero"
import { Pricing } from "@/components/site/pricing"

export default function PricingPage({ expandable = false }: { expandable?: boolean }) {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Honest, straightforward pricing."
        intro="Four pricing options for homeowners and trade professionals — plus a sketch tool that works out your square footage and ballparks your fabrication and installation cost."
        image="/images/gallery/kitchen-2.webp"
        position="50% 75%"
      />
      <Pricing expandable={expandable} />
      <Faq initialCategory="Pricing" className="bg-white" />
      <CtaBand />
    </>
  )
}
