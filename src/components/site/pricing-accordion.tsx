import { useState } from "react"
import { Check, Plus } from "lucide-react"
import { Link } from "react-router"
import { business, pricingPrograms } from "@/data/site"
import { cn } from "@/lib/utils"

export function PricingAccordion() {
  const [expanded, setExpanded] = useState<number | null>(null)

  return (
    <div className="mt-12">
      <p className="mb-5 text-center text-sm text-muted-foreground">
        Hover over a program to explore it, or tap its name.
      </p>
      <div className="overflow-hidden rounded-sm border border-stone-200">
        {pricingPrograms.map((program, index) => {
          const open = expanded === index
          const triggerId = `program-trigger-${index}`
          const panelId = `program-details-${index}`
          return (
            <article
              key={program.name}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setExpanded(index)
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) {
                  setExpanded((current) => current === index ? null : current)
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setExpanded((current) => current === index ? null : current)
                }
              }}
              className={cn(
                "border-b border-stone-200 transition-colors duration-200 last:border-b-0 motion-reduce:transition-none",
                open ? "bg-navy-900 text-white" : "bg-white text-navy-900"
              )}
            >
              <h3>
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={(event) => {
                    // A mouse already opens the row on hover; touch and keyboard toggle it.
                    if (event.detail > 0 && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
                      setExpanded(index)
                    } else {
                      setExpanded((current) => current === index ? null : index)
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setExpanded(null)
                  }}
                  className="flex min-h-24 w-full items-center justify-between gap-5 px-5 py-7 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-red sm:px-9 sm:py-8"
                >
                  <span className="font-heading text-3xl sm:text-4xl">{program.name}</span>
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full border", open ? "border-white/30" : "border-stone-200")}>
                    <Plus aria-hidden="true" className={cn("size-5 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-45")} />
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!open}
                inert={!open}
                className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="mx-5 grid gap-7 border-t border-white/20 py-7 sm:mx-9 sm:py-9 md:grid-cols-[0.65fr_1.1fr_1.5fr] md:gap-8">
                    <div>
                      <p className="text-sm text-white/70">{program.tag}</p>
                      <p className="mt-3 font-heading text-5xl">{program.price}</p>
                      {program.unit && <p className="mt-2 text-sm text-white/75">{program.unit}</p>}
                      {program.priceDetail && <p className="mt-2 text-xs text-white/75">{program.priceDetail}</p>}
                    </div>
                    <p className="text-base leading-relaxed text-white/85">{program.description}</p>
                    <div>
                      <ul className="grid gap-3 text-sm leading-relaxed">
                        {program.features.map((feature) => (
                          <li key={feature} className="flex gap-3">
                            <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-white/75" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      {program.contactLabel && (
                        <a href={business.phoneHref} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-sm bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-brand-red-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                          {program.contactLabel}
                        </a>
                      )}
                      {program.moreLink && (
                        <Link to={program.moreLink.to} className="mt-3 flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4 hover:text-white/80">
                          {program.moreLink.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
