import { ArrowUpRight } from "lucide-react"
import type { SurfaceBrand } from "@/data/brands"
import { partnerLogos } from "./reviews"

export function BrandGrid({
  id,
  title,
  intro,
  action,
  brands,
}: {
  id: string
  title: string
  intro: string
  action: string
  brands: SurfaceBrand[]
}) {
  return (
    <div id={id} className="mt-10">
      <h3 className="font-heading text-3xl text-navy-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{intro} Links open in a new tab.</p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((b) => {
          const logo = partnerLogos.find((p) => p.name === b.logo)
          return (
            <li key={b.line}>
              <a
                href={b.url}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full flex-col items-center gap-4 rounded-sm border border-stone-200 p-6 text-center transition-colors hover:border-navy-800 focus-visible:ring-3 focus-visible:ring-navy-600 focus-visible:outline-none"
              >
                <span className="flex h-14 items-center" aria-hidden="true">
                  {logo ? (
                    <img src={logo.src} alt="" width={logo.w} height={logo.h} loading="lazy" className="h-10 w-auto max-w-[180px] object-contain" />
                  ) : (
                    <span className="font-heading text-2xl text-navy-800">{b.name}</span>
                  )}
                </span>
                <span>
                  <span className="block font-heading text-xl text-navy-900">{b.line}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{b.name}</span>
                </span>
                <span className="mt-auto inline-flex items-center gap-1 text-[0.7rem] font-semibold tracking-[0.16em] text-navy-800 uppercase group-hover:text-brand-red">
                  {action} <ArrowUpRight className="size-3.5" />
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
