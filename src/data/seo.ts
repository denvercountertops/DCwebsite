import { posts } from "./blog"
import { cities } from "./cities"

export type PageMeta ={ title: string; description: string; hero?: string; noindex?: boolean }

export const pageMeta: Record<string, PageMeta> = {
  "/": {
    title: "Denver Countertops | Granite & Quartz Countertops in Denver, CO",
    description:
      "Custom granite, quartz and quartzite countertops — laser templated, CNC fabricated and installed in-house in 7–10 days. Family owned since 2008. Free quotes: (720) 620-1189.",
    hero: "/images/gallery/kitchen-2.webp",
  },
  "/countertops": {
    title: "Custom Granite & Quartz Countertops | Fabrication & Installation | Denver Countertops",
    description:
      "Kitchen, island, vanity and outdoor countertops made in our own Denver-area shop: digital laser templating, CNC fabrication, every edge profile, Karran and ESI sinks, and a 1-year workmanship warranty.",
    hero: "/images/gallery/kitchen-2.webp",
  },
  "/materials": {
    title: "Countertop Materials Guide | Granite, Quartz, Quartzite | Denver Countertops",
    description:
      "Compare granite, quartz, quartzite, marble, soapstone and solid surface countertops: care and best uses. Visit our Englewood showroom.",
    hero: "/images/marble.jpg",
  },
  "/deals": {
    title: "Slab Clearance | Denver Countertops",
    description:
      "Big savings on select granite, quartz, and quartzite slabs in Denver. Browse our slab clearance selection.",
    hero: "/images/marble.jpg",
  },
  "/pricing": {
    title: "Countertop Pricing | Denver Countertops",
    description:
      "Compare four countertop pricing options: Build Your Own, Standard Service, DC Value, and special Trade & Volume pricing. Sketch your project for a labor estimate.",
    hero: "/images/gallery/kitchen-2.webp",
  },
  "/our-work": {
    title: "Our Work | Countertop Gallery | Denver Countertops",
    description:
      "Waterfall islands, full-height backsplashes, outdoor kitchens and more — countertop projects templated, fabricated and installed by Denver Countertops.",
    hero: "/images/projects/project-1.webp",
  },
  "/about": {
    title: "About Us | Denver Countertops",
    description:
      "Family owned since 2008, Denver Countertops fabricates and installs custom countertops across Colorado with our own team — we never subcontract.",
    hero: "/images/gallery/kitchen-3.webp",
  },
  "/services": {
    title: "Services | Countertops, Porcelain Walls, Repairs & Remodeling | Denver Countertops",
    description:
      "Custom countertops are our specialty. Our in-house team also handles porcelain wall panels, stone repairs and complete kitchen & bath remodels.",
    hero: "/images/gallery/kitchen-5.webp",
  },
  "/faq": {
    title: "Countertop FAQ | Denver Countertops",
    description:
      "Answers to 80+ countertop questions: materials, sinks, edge profiles, pricing, our process, installation, care and more.",
    hero: "/images/gallery/kitchen-5.webp",
  },
  "/contractors": {
    title: "For Contractors | Partner Programs | Denver Countertops",
    description:
      "Partner programs for contractors, builders, developers, designers and remodelers: referrals, volume pricing and private label fabrication. Apply online or call (720) 620-1189.",
    hero: "/images/gallery/kitchen-4.webp",
  },
  "/contact": {
    title: "Contact Us | Free Countertop Quote | Denver Countertops",
    description:
      "Get a free countertop quote or visit our showroom at 2101 W College Ave, Englewood, CO. Call (720) 620-1189. Open Mon–Fri 8–4:30, Sat by appointment.",
  },
}

pageMeta["/pricing-preview"] = {
  ...pageMeta["/pricing"],
  title: "Pricing Layout Sample | Denver Countertops",
  noindex: true,
}

pageMeta["/deals"] = {
  title: "Full Slab Clearance | Denver Countertops",
  description: pageMeta["/deals"].description,
  hero: pageMeta["/deals"].hero,
}

pageMeta["/deals/remnants"] = {
  title: "Granite & Quartz Remnants | Denver Countertops",
  description:
    "Discounted granite, quartz and quartzite remnants for vanities, fireplaces, bar tops and small projects. Call (720) 620-1189 for today's remnant list.",
  hero: "/images/slabs/whisper-white.webp",
}

pageMeta["/blog"] = {
  title: "Countertop & Remodeling Tips | Denver Countertops Blog",
  description: "Straight answers on buying, budgeting, removing and caring for countertops from the Denver Countertops team.",
  hero: "/images/projects/project-7.webp",
}
for (const p of posts) {
  pageMeta[`/blog/${p.slug}`] = {
    title: `${p.title} | Denver Countertops`,
    description: p.description.length > 160 ? `${p.description.slice(0, 157).replace(/\s+\S*$/, "")}…` : p.description,
    hero: p.cover?.src,
  }
}

pageMeta["/service-areas"] = {
  title: "Service Areas | Countertops Across the Denver Metro | Denver Countertops",
  description:
    "Custom countertops templated, fabricated and installed by our own team in Denver, Aurora, Lakewood, Arvada, Westminster, Thornton, Centennial, Boulder, Broomfield, Castle Rock and more.",
  hero: "/images/projects/project-9.webp",
}
for (const c of cities) {
  pageMeta[`/service-areas/${c.slug}`] = {
    title: c.seo?.title ?? `Countertops in ${c.name}, CO | Granite & Quartz | Denver Countertops`,
    description: c.seo?.description ?? `${c.intro} Free quotes: (720) 620-1189.`,
    hero: c.image,
  }
}

export const notFoundMeta: PageMeta = {
  title: "Page not found | Denver Countertops",
  description: "The page you're looking for couldn't be found.",
}

// Some hosts add a trailing slash (/pricing/), so ignore it when looking up the page.
export const metaFor = (pathname: string) => pageMeta[pathname.replace(/(.)\/+$/, "$1")] ?? notFoundMeta
