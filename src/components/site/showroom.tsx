import { Check, MapPin, Phone } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { business, showroomHighlights, showroomPhotos } from "@/data/site"
import { partnerLogos } from "./reviews"
import { SectionHeading } from "./section-heading"

export function Showroom() {
  return (
    <section id="showroom" className="scroll-mt-18 border-b border-stone-200 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow="Visit our showroom" title="Many brands. One showroom." align="left">
              Compare samples from many brands in one place, instead of driving from vendor to vendor.
            </SectionHeading>

            <ul className="reveal mt-8 grid gap-3 sm:grid-cols-2">
              {showroomHighlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-navy-900">
                  <Check className="mt-1 size-4 shrink-0 text-brand-red" /> {h}
                </li>
              ))}
            </ul>

            <div className="reveal mt-8 rounded-sm bg-stone-50 p-6">
              <p className="font-heading text-2xl text-navy-900">Want to see full slabs?</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every natural stone slab is different. We recommend scheduling an appointment to meet us at one of our vendors&apos; warehouses, where you can see full slabs of granite, quartzite, marble, soapstone and other natural stone in person.
              </p>
            </div>

            <div className="reveal mt-10 border-t border-stone-200 pt-8">
              <p className="eyebrow text-muted-foreground">Brands include</p>
              <ul className="mt-6 grid grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-4">
                {partnerLogos.map((p) => (
                  <li key={p.name} className="flex justify-center">
                    <a href={p.url} target="_blank" rel="noreferrer" aria-label={`${p.name} website (opens in a new tab)`} className="flex min-h-11 items-center rounded-sm transition-opacity hover:opacity-70">
                      <img src={p.src} alt={p.name} width={p.w} height={p.h} loading="lazy" className="h-9 w-auto max-w-full object-contain" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted-foreground">…and more.</p>
            </div>
          </div>

          <div className="reveal self-start rounded-sm bg-navy-900 p-6 text-white sm:p-10">
            <h3 className="font-heading text-3xl">Plan your visit</h3>
            <p className="mt-4 text-white/80">{business.address}</p>
            <ul className="mt-6 grid gap-2 border-y border-white/15 py-5 text-sm">
              {business.hours.map((h) => (
                <li key={h.days} className="flex flex-wrap justify-between gap-x-6">
                  <span className="text-white/70">{h.days}</span>
                  <span>{h.time}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-white/80">
              No appointment is needed to visit the showroom or tour our shop on weekdays. Walk-ins are welcome, though we
              recommend an appointment so we can give you the full time you deserve.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <Button asChild className="h-12 rounded-sm bg-brand-red px-4 text-xs font-semibold tracking-[0.18em] uppercase hover:bg-brand-red-dark">
                <a href={business.mapsUrl} target="_blank" rel="noreferrer">
                  <MapPin /> Visit our showroom
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-sm border-white/40 bg-transparent px-4 text-xs font-semibold tracking-[0.18em] text-white uppercase hover:bg-white hover:text-navy-900"
              >
                <a href={business.phoneHref}>
                  <Phone /> {business.phone}
                </a>
              </Button>
            </div>
          </div>
        </div>

        {showroomPhotos.length > 0 && (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {showroomPhotos.map((p) => (
              <img key={p.src} src={p.src} alt={p.alt} loading="lazy" className="reveal aspect-[4/3] w-full rounded-sm object-cover" />
            ))}
          </div>
        )}

        <div className="reveal mt-16 grid gap-8 rounded-sm border border-stone-200 bg-stone-50 p-6 sm:p-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-brand-red">Contractors · Builders · Developers · Designers</p>
            <h3 className="mt-3 font-heading text-3xl text-navy-900 md:text-4xl">Your countertop partner on every project.</h3>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Whether you&apos;re a contractor, builder, developer or designer, we want to work alongside you. Compare samples
              from many brands in one showroom, tour our fabrication facility and talk with us about volume pricing for your
              projects.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Button asChild className="h-12 rounded-sm bg-navy-800 px-4 text-xs font-semibold tracking-[0.18em] uppercase hover:bg-navy-600">
              <a href={business.phoneHref}>
                <Phone /> Call to set up a visit
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-12 rounded-sm border-navy-800/30 px-4 text-xs font-semibold tracking-[0.18em] text-navy-800 uppercase"
            >
              <Link to="/pricing">See trade pricing</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
