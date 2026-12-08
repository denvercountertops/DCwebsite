import { Check } from "lucide-react"
import { ContractorForm } from "@/components/site/contractor-form"
import { CtaBand, PageHero } from "@/components/site/hero"
import { SectionHeading } from "@/components/site/section-heading"
import { contractorPrograms, contractorReasons } from "@/data/contractors"

export default function ContractorsPage() {
  return (
    <>
      <PageHero
        eyebrow="For Contractors"
        title="Your countertop partner on every project."
        intro="Whether you're a contractor, builder, developer or designer, we want to work alongside you. Choose the program that fits your business and apply below."
        image="/images/gallery/kitchen-4.webp"
        position="50% 60%"
      />

      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Why work with us" title="One shop, start to finish." />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {contractorReasons.map((r, i) => (
              <div key={r.title} className="reveal rounded-sm border border-stone-200 bg-stone-50 p-6" style={{ transitionDelay: `${i * 90}ms` }}>
                <h3 className="font-heading text-2xl text-navy-900">{r.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="programs" className="scroll-mt-28 bg-stone-50 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Partner programs" title="Three ways to work with us.">
            Pricing and commission depend on your type of business and the volume of work. Apply below and we&apos;ll go over
            the details with you.
          </SectionHeading>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {contractorPrograms.map((p, i) => (
              <article key={p.name} className="reveal flex flex-col rounded-sm border border-stone-200 bg-white p-6 xl:p-8" style={{ transitionDelay: `${i * 90}ms` }}>
                <p className="eyebrow text-brand-red">{p.tag}</p>
                <h3 className="mt-3 font-heading text-3xl text-navy-900">{p.name}</h3>
                <p className="mt-4 leading-relaxed text-muted-foreground">{p.summary}</p>
                <ul className="mt-6 grid gap-2.5 border-t border-stone-200 pt-6 text-sm">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand-red" /> {pt}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="apply" className="scroll-mt-28 bg-white py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <SectionHeading eyebrow="Apply" title="Tell us about your business." align="left">
            Fill out this form with your company information. Once we review it, we&apos;ll contact you with program details
            and pricing for your type of business.
          </SectionHeading>
          <div className="reveal rounded-sm border border-stone-200 bg-stone-50 p-6 sm:p-10">
            <ContractorForm />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
