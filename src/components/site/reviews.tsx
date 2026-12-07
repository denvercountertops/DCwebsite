import { Quote, Star } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { reviews } from "@/data/site"
import { SectionHeading } from "./section-heading"

export function Reviews() {
  return (
    <section id="reviews" className="overflow-hidden bg-navy-900 py-20 text-white md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading eyebrow="What our customers say" title="Stress-free, start to finish." light />

        <Carousel opts={{ align: "start", loop: true }} className="reveal mt-14">
          <CarouselContent className="-ml-6">
            {reviews.map((r) => (
              <CarouselItem key={r.name} className="pl-6 md:basis-1/2 lg:basis-1/3">
                <figure className="flex h-full flex-col gap-6 rounded-sm border border-white/10 bg-white/[0.04] p-8">
                  <div className="flex items-center justify-between">
                    <span className="flex text-star" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="size-4 fill-current" />
                      ))}
                    </span>
                    <Quote className="size-8 text-white/15" />
                  </div>
                  <blockquote className="flex-1 leading-relaxed text-white/85">“{r.text}”</blockquote>
                  <figcaption className="flex items-center gap-3 border-t border-white/10 pt-5">
                    <span className="flex size-10 items-center justify-center rounded-full bg-brand-red font-heading text-lg">
                      {r.name[0]}
                    </span>
                    <span className="text-sm font-semibold tracking-wide">{r.name}</span>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-10 flex justify-center gap-3">
            <CarouselPrevious className="static size-11 translate-y-0 rounded-sm border-white/30 bg-transparent text-white hover:bg-white hover:text-navy-900" />
            <CarouselNext className="static size-11 translate-y-0 rounded-sm border-white/30 bg-transparent text-white hover:bg-white hover:text-navy-900" />
          </div>
        </Carousel>
      </div>
    </section>
  )
}

export const partnerLogos = [
  { name: "Cambria", w: 218, h: 52, url: "https://www.cambriausa.com/" },
  { name: "Arizona Tile", w: 218, h: 52, url: "https://www.arizonatile.com/" },
  { name: "Silestone", w: 218, h: 52, url: "https://www.cosentino.com/usa/silestone/" },
  { name: "MSI", w: 158, h: 66, url: "https://www.msisurfaces.com/" },
  { name: "Dorado", w: 389, h: 129, url: "https://doradosurfaces.com/" },
  { name: "Daltile", w: 1423, h: 291, url: "https://www.daltile.com/" },
  { name: "Q Premium Natural Quartz by MSI", w: 158, h: 75, url: "https://www.msisurfaces.com/quartz-countertops/" },
  { name: "Francini", w: 557, h: 151, url: "https://www.francinimarble.com/" },
].map((p, i) => ({ ...p, src: `/images/partners/partner-${i + 1}.png` }))

const stoneCollection = (slug: string) => `https://www.thestonecollection.com/products/${slug}/`

// Logos are from each supplier's website (or The Stone Collection's). Brands without `src` show as their name.
// `dark` marks a white logo that needs a dark backing; `tall` marks a stacked logo that needs more height.
type Partner = { name: string; sub?: string; url: string; src?: string; w?: number; h?: number; dark?: boolean; tall?: boolean }

const brandLogo = (file: string, w: number, h: number) => ({ src: `/images/brands/${file}`, w, h })

const morePartners: Partner[] = [
  { name: "Viatera", url: "https://www.lxhausys.com/us/products/viatera-quartz-surface/viatera-finder", ...brandLogo("viatera.svg", 406, 72), dark: true },
  { name: "HIMACS", url: "https://www.lxhausys.com/us/products/himacs-solid-surface", ...brandLogo("himacs.svg", 391, 72), dark: true },
  { name: "Dekton by Cosentino", url: "https://www.cosentino.com/usa/dekton/", ...brandLogo("dekton.svg", 322, 47), dark: true },
  { name: "Corian", url: "https://www.corian.com/en-us/colors/view-all-colors.html", ...brandLogo("corian.png", 1480, 1096), tall: true },
  { name: "Hanex Solid Surfaces", url: "https://hyundailncusa.com/hanex-solid-surfaces-colors", ...brandLogo("hanex.svg", 128, 128), tall: true },
  { name: "Neolith", url: "https://www.neolith.com/" },
  { name: "Caesarstone", url: stoneCollection("caesarstone-quartz"), ...brandLogo("caesarstone.png", 930, 146) },
  { name: "Diresco", url: stoneCollection("diresco"), ...brandLogo("diresco.png", 918, 252) },
  { name: "Earth Elements", url: stoneCollection("earth-elements") },
  { name: "Pure Surfaces", url: stoneCollection("pure-surfaces") },
  { name: "Nautilo", url: stoneCollection("nautilo-porcelain") },
  { name: "Lundhs Real Stone", url: stoneCollection("lundhs-real-stone"), ...brandLogo("lundhs.png", 200, 114), tall: true },
  { name: "Sicis", sub: "Vetrite", url: stoneCollection("sicis-vetrite"), ...brandLogo("sicis.png", 916, 304) },
  { name: "Vetrazzo", url: stoneCollection("vetrazzo"), ...brandLogo("vetrazzo.png", 2560, 853) },
]

export const allPartners: Partner[] = [...partnerLogos, ...morePartners]

export function PartnerMark({ partner: p, alt, height, imgClass = "" }: { partner: Partner; alt: string; height: string; imgClass?: string }) {
  if (!p.src) return <BrandName name={p.name} sub={p.sub} />
  const img = (
    <img
      src={p.src}
      alt={alt}
      width={p.w}
      height={p.h}
      loading="lazy"
      className={`w-auto max-w-full object-contain ${p.dark ? "h-5" : p.tall ? "h-14" : height} ${imgClass}`}
    />
  )
  return p.dark ? <span className="flex rounded-md bg-black px-3 py-2.5">{img}</span> : img
}

export function BrandName({ name, sub }: { name: string; sub?: string }) {
  return (
    <span className="text-center leading-tight">
      <span className="block font-heading text-xl whitespace-nowrap text-navy-900">{name}</span>
      {sub && <span className="block text-xs whitespace-nowrap text-muted-foreground">{sub}</span>}
    </span>
  )
}

export function Partners() {
  return (
    <section aria-label="Our suppliers and partners" className="border-y border-stone-200 bg-white py-10">
      <p className="eyebrow mb-8 text-center text-muted-foreground">Proud to work with the industry's best suppliers</p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div
          className="flex w-max animate-marquee items-center gap-16 pr-16 motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-16"
          style={{ animationDuration: `${allPartners.length * 5}s` }}
        >
          {[...allPartners, ...allPartners].map((p, i) => (
            <a
              key={i}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${p.name} website (opens in a new tab)`}
              aria-hidden={i >= allPartners.length || undefined}
              tabIndex={i >= allPartners.length ? -1 : undefined}
              className={`flex min-h-11 shrink-0 items-center rounded-sm ${i >= allPartners.length ? "motion-reduce:hidden" : ""}`}
            >
              <PartnerMark
                partner={p}
                alt={i < allPartners.length ? p.name : ""}
                height="h-10"
                imgClass="max-w-[160px]! opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
