import { useState } from "react"
import { Link } from "react-router"
import { Calculator, Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { business, pricingPrograms } from "@/data/site"
import { cn } from "@/lib/utils"
import { SectionHeading } from "./section-heading"
import { useQuote } from "./quote-context"
import { CountertopSketch } from "./countertop-sketch"
import { PricingAccordion } from "./pricing-accordion"
import { EstimateProvider, ProgramSelector, AddOnOptions, EstimateBreakdown, EstimateNotes, useEstimate } from "./estimate-options"
import { calculateEstimate, estimateSummary, estimateDisclaimer, usd } from "@/lib/estimate"
import { trackEvent } from "@/lib/analytics"

function Estimator() {
  const { openQuote } = useQuote()
  const { program, quantities, includeTemplate, includeInstallation } = useEstimate()
  const [sqft, setSqft] = useState(45)
  const { total } = calculateEstimate(sqft, program, quantities, includeTemplate, includeInstallation)

  return (
    <div className="reveal grid overflow-hidden rounded-sm border border-stone-200 bg-white lg:grid-cols-[1.2fr_1fr]">
      <div className="p-6 sm:p-10">
        <p className="eyebrow flex items-center gap-2 text-brand-red">
          <Calculator className="size-4" /> Ballpark estimator
        </p>
        <h3 className="mt-3 font-heading text-3xl text-navy-900">Estimate your labor cost in seconds.</h3>

        <ProgramSelector tool="ballpark" />

        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <label htmlFor="sqft" className="text-sm font-medium text-navy-900">Countertop area</label>
            <span className="font-heading text-2xl text-navy-800 tabular-nums">{sqft} sq ft</span>
          </div>
          <Slider
            id="sqft"
            min={10}
            max={150}
            step={1}
            value={[sqft]}
            onValueChange={(v) => setSqft(v[0])}
            className="mt-4"
            aria-label="Countertop square footage"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Tip: a typical kitchen is 30–50 sq ft; a single vanity is 6–10 sq ft.
          </p>
        </div>

        <AddOnOptions tool="ballpark" />
      </div>

      <div className="flex flex-col justify-between gap-8 bg-navy-900 p-6 text-white sm:p-10">
        <div>
          <p className="eyebrow text-white/60">Estimated fabrication &amp; installation</p>
          <p className="mt-3 font-heading text-6xl tabular-nums md:text-7xl">{usd(total)}</p>
          <EstimateBreakdown sqft={sqft} />
          <ul className="mt-6 grid gap-2 text-sm text-white/75">
            {program === "standard" ? (
              <>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-white" /> Basic edges, cutouts &amp; faucet holes included</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-white" /> Free on-site template included with Standard Service</li>
              </>
            ) : (
              <>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-white" /> {includeInstallation ? "$18/sf fabrication + $12/sf installation" : "$18/sf fabrication only. Installation not included"}</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-white" /> {includeTemplate ? "Includes selected $250 template appointment" : "Template declined — customer supplies dimensions"}</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-white" /> Paid at the start of the project</li>
              </>
            )}
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-xs leading-relaxed text-white/55">
            {estimateDisclaimer(program, includeTemplate, includeInstallation)}
          </p>
          <EstimateNotes className="text-xs leading-relaxed text-white/55" />
          <Button
            onClick={() => {
              trackEvent("exact_price_clicked", { tool: "ballpark", program })
              openQuote({ title: "Get my exact price", message: `Estimator: ${estimateSummary(sqft, program, quantities, includeTemplate, includeInstallation)}` })
            }}
            className="h-12 rounded-sm bg-brand-red text-xs font-semibold tracking-[0.2em] uppercase hover:bg-brand-red-dark"
          >
            Get my exact price
          </Button>
        </div>
      </div>
    </div>
  )
}

export function Pricing({ expandable = false }: { expandable?: boolean }) {
  return (
    <EstimateProvider>
    <section id="pricing" className="bg-stone-50 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading eyebrow="Transparent pricing" title="A program for every project.">
          Four ways to work with us — from individual projects to special pricing for trade professionals with volume work.
        </SectionHeading>

        {expandable ? <PricingAccordion /> : <div className="mt-14 grid gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
          {pricingPrograms.map((p, i) => (
            <article
              key={p.name}
              className={cn(
                "reveal relative row-span-5 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-sm border p-5 xl:p-6",
                p.featured ? "border-navy-800 bg-navy-800 text-white" : "border-stone-200 bg-white"
              )}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <div><Badge
                className={cn(
                  "h-auto max-w-full whitespace-normal self-start rounded-sm px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.14em] uppercase",
                  p.featured ? "bg-brand-red text-white" : "bg-navy-100 text-navy-800"
                )}
              >
                {p.tag}
              </Badge></div>
              <h3 className={cn("mt-5 font-heading text-[1.75rem] leading-tight", p.featured ? "text-white" : "text-navy-900")}>{p.name}</h3>
              <p className="mt-4 flex flex-col items-start gap-2">
                <span className={cn("font-heading text-5xl", p.featured ? "text-white" : "text-navy-800")}>{p.price}</span>
                {p.unit && <span className={cn("text-sm", p.featured ? "text-white/70" : "text-muted-foreground")}>{p.unit}</span>}
                {p.priceDetail && <span className={cn("text-xs", p.featured ? "text-white/70" : "text-muted-foreground")}>{p.priceDetail}</span>}
              </p>
              <p className={cn("mt-4 text-sm leading-relaxed", p.featured ? "text-white/80" : "text-muted-foreground")}>
                {p.description}
              </p>
              <div className={cn("mt-6 flex flex-col border-t pt-6", p.featured ? "border-white/15" : "border-stone-200")}>
              <ul className="grid gap-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className={cn("mt-0.5 size-4 shrink-0", p.featured ? "text-white" : "text-brand-red")} /> {f}
                  </li>
                ))}
              </ul>
              {p.contactLabel && (
                <a href={business.phoneHref} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-sm bg-brand-red px-3 py-3 text-center text-sm font-semibold text-white hover:bg-brand-red-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-red">
                  {p.contactLabel}
                </a>
              )}
              {p.moreLink && (
                <Link to={p.moreLink.to} className="mt-3 inline-flex min-h-11 items-center justify-center text-sm font-semibold text-navy-800 underline underline-offset-4 hover:text-brand-red">
                  {p.moreLink.label}
                </Link>
              )}
              </div>
            </article>
          ))}
        </div>}

        <div className="mt-16 grid gap-10">
          <CountertopSketch />
          <Estimator />
        </div>
      </div>
    </section>
    </EstimateProvider>
  )
}
