import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { graniteColors } from "@/data/granite"
import { marbleColors } from "@/data/marble"
import { quartziteColors } from "@/data/quartzite"
import { soapstoneColors } from "@/data/soapstone"
import { cn } from "@/lib/utils"

const FIRST = 12

type Gallery = {
  title: string
  noun: string
  colors: { name: string; image: string; finish?: string }[]
  credit: { name: string; url: string }
}

const stones = {
  Granite: { title: "Granite colors", noun: "granite", colors: graniteColors, credit: { name: "Arizona Tile", url: "https://www.arizonatile.com/products/slab/granite/" } },
  Quartzite: { title: "Quartzite colors", noun: "quartzite", colors: quartziteColors, credit: { name: "Arizona Tile", url: "https://www.arizonatile.com/products/slab/quartzite/" } },
  Marble: { title: "Marble and dolomite colors", noun: "marble", colors: marbleColors, credit: { name: "Arizona Tile", url: "https://www.arizonatile.com/products/slab/marble/" } },
  Soapstone: { title: "Soapstone colors", noun: "soapstone", colors: soapstoneColors, credit: { name: "Dorado Surfaces", url: "https://doradosurfaces.com/" } },
} satisfies Record<string, Gallery>

export type GalleryStone = keyof typeof stones
export const hasGallery = (name: string): name is GalleryStone => name in stones

export function StoneGallery({ stone }: { stone: GalleryStone }) {
  const { title, noun, colors, credit }: Gallery = stones[stone]
  const [showAll, setShowAll] = useState(false)
  const [index, setIndex] = useState<number | null>(null)
  const step = (d: number) => setIndex((i) => (i === null ? i : (i + d + colors.length) % colors.length))
  const current = index === null ? null : colors[index]

  return (
    <div id={`${noun}-colors`} className="mt-10">
      <h3 className="font-heading text-3xl text-navy-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Tap a color to see it larger. {stone === "Marble" ? "Marble and dolomite are" : `${stone} is`} natural stone, so each slab varies from its photo. We recommend an appointment to see full slabs in
        person at one of our vendors&apos; warehouses.
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {colors.map((c, i) => (
          <li key={c.name} className={cn(!showAll && i >= FIRST && "hidden")}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group block w-full text-left focus-visible:ring-3 focus-visible:ring-navy-600 focus-visible:outline-none"
            >
              <span className="block overflow-hidden rounded-sm bg-stone-100">
                <img
                  src={c.image}
                  alt={`${c.name} stone`}
                  width={540}
                  height={540}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </span>
              <span className="mt-2 block text-sm font-semibold text-navy-900">{c.name}</span>
              {c.finish && <span className="block text-xs text-muted-foreground">{c.finish}</span>}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col items-center gap-3">
        {colors.length > FIRST && (
          <Button
            variant="outline"
            aria-expanded={showAll}
            onClick={() => setShowAll((v) => !v)}
            className="h-12 rounded-sm border-navy-800/30 px-7 text-xs font-semibold tracking-[0.18em] text-navy-800 uppercase"
          >
            {showAll ? "Show fewer" : `Show all ${colors.length} colors`}
          </Button>
        )}
        <p className="text-xs text-muted-foreground">Photos and color names courtesy of{" "}
          <a href={credit.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-navy-800">
            {credit.name}
          </a>
          .
        </p>
      </div>

      <Dialog open={current !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <DialogContent
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1)
            if (e.key === "ArrowLeft") step(-1)
          }}
          className="max-w-[min(580px,calc(100%-2rem))] gap-3 rounded-sm bg-white p-4 sm:max-w-[min(580px,calc(100%-2rem))]"
        >
          <DialogTitle className="pr-8 font-heading text-2xl text-navy-900">{current?.name}</DialogTitle>
          <DialogDescription className="sr-only">Color photo from {credit.name}</DialogDescription>
          {current && (
            <img src={current.image} alt={`${current.name} stone`} className="max-h-[65vh] w-full rounded-sm object-contain" />
          )}
          <div className="flex items-center justify-between gap-4">
            <Button size="icon-lg" variant="secondary" aria-label="Previous color" onClick={() => step(-1)}>
              <ChevronLeft />
            </Button>
            <span className="text-xs text-muted-foreground tabular-nums">
              {(index ?? 0) + 1} / {colors.length}
            </span>
            <Button size="icon-lg" variant="secondary" aria-label="Next color" onClick={() => step(1)}>
              <ChevronRight />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
