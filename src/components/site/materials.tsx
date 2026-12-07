import { Check, Droplets, Home } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { otherNaturalStone, otherSurfaces, porcelainBrands, quartzBrands, solidSurfaceBrands } from "@/data/brands"
import { materials } from "@/data/site"
import { hasGallery, StoneGallery } from "./stone-gallery"
import { BrandGrid } from "./brand-grid"
import { SectionHeading } from "./section-heading"

export function Materials() {
  const { hash } = useLocation()
  const [tab, setTab] = useState(materials[0].name)
  // Lets other pages link straight to the solid surface tab.
  useEffect(() => {
    if (hash === "#solid-surface") setTab("Solid surface")
  }, [hash])

  return (
    <section id="materials" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Material guide" title="Granite, quartz, or something else?">
          Every material has its strengths. Compare them side by side — then come compare samples in our showroom.
        </SectionHeading>

        <Tabs id="solid-surface" value={tab} onValueChange={setTab} className="reveal mt-12 scroll-mt-28 gap-8">
          <TabsList className="mx-auto flex h-auto! w-full max-w-3xl flex-wrap justify-center gap-1 rounded-sm bg-stone-100 p-1">
            {materials.map((m) => (
              <TabsTrigger
                key={m.name}
                value={m.name}
                className="h-10 flex-none rounded-[3px] px-4 text-xs font-semibold tracking-wider text-navy-900 uppercase data-[state=active]:bg-navy-800 data-[state=active]:text-white sm:px-5"
              >
                {m.name}
              </TabsTrigger>
            ))}
            <TabsTrigger
              value="Porcelain"
              className="h-10 flex-none rounded-[3px] px-4 text-xs font-semibold tracking-wider text-navy-900 uppercase data-[state=active]:bg-navy-800 data-[state=active]:text-white sm:px-5"
            >
              Porcelain
            </TabsTrigger>
          </TabsList>

          {materials.map((m) => (
            <TabsContent key={m.name} value={m.name} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="grid gap-10 rounded-sm border border-stone-200 p-6 sm:p-10 md:grid-cols-[1.3fr_1fr]">
                <div>
                  <h3 className="font-heading text-4xl text-navy-900">{m.name}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{m.summary}</p>
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {m.good.map((g) => (
                      <li key={g} className="flex items-start gap-2 text-sm text-navy-900">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand-red" /> {g}
                      </li>
                    ))}
                  </ul>
                </div>
                <dl className="grid content-start gap-6 border-stone-200 md:border-l md:pl-10">
                  <div>
                    <dt className="eyebrow flex items-center gap-2 text-navy-600">
                      <Home className="size-4" /> Best for
                    </dt>
                    <dd className="mt-2 text-navy-900">{m.bestFor}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow flex items-center gap-2 text-navy-600">
                      <Droplets className="size-4" /> Care
                    </dt>
                    <dd className="mt-2 text-navy-900">{m.care}</dd>
                  </div>
                  <Link
                    to="/contact"
                    className="mt-2 inline-flex items-center justify-center rounded-sm border border-navy-800 px-5 py-3 text-[0.7rem] font-semibold tracking-[0.18em] text-navy-800 uppercase transition-colors hover:bg-navy-800 hover:text-white"
                  >
                    See {m.name.toLowerCase()} in our showroom
                  </Link>
                </dl>
              </div>
              {hasGallery(m.name) && <StoneGallery stone={m.name} />}
              {m.name === "Solid surface" && (
                <BrandGrid
                  id="solid-surface-brands"
                  title="Solid surface brands"
                  intro="Browse each brand's colors online, then see solid surface samples in our showroom."
                  action="See colors"
                  brands={solidSurfaceBrands}
                />
              )}
              {m.name === "Quartz" && (
                <BrandGrid
                  id="quartz-brands"
                  title="Quartz brands we carry"
                  intro="Browse each brand's quartz online, then compare samples in our showroom."
                  action="See quartz"
                  brands={quartzBrands}
                />
              )}
            </TabsContent>
          ))}

          <TabsContent value="Porcelain" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <BrandGrid
              id="porcelain-brands"
              title="Porcelain and sintered surfaces"
              intro="Large-format slabs for countertops, walls, showers, backsplashes and fireplace surrounds."
              action="See surfaces"
              brands={porcelainBrands}
            />
          </TabsContent>
        </Tabs>

        <div className="reveal mt-16 border-t border-stone-200 pt-6">
          <BrandGrid
            id="more-surfaces"
            title="More surfaces we carry"
            intro="Specialty stone and glass surfaces."
            action="See surfaces"
            brands={otherSurfaces}
          />
          <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
            More natural stone:{" "}
            {otherNaturalStone.map((s, i) => (
              <span key={s.name}>
                {i > 0 && " · "}
                <a href={s.slug} target="_blank" rel="noreferrer" className="font-semibold text-navy-800 underline underline-offset-4 hover:text-brand-red">
                  {s.name}
                </a>
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
