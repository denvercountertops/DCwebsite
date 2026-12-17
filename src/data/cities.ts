export type City = {
  slug: string
  name: string
  county: string
  intro: string
  detail: string
  areas?: string[]
  nearby: string[]
  image: string
  seo?: { title: string; description: string }
}

export const cities: City[] = [
  {
    slug: "denver",
    name: "Denver",
    county: "City and County of Denver",
    intro:
      "From Wash Park bungalows to LoDo lofts, we template, fabricate and install custom granite, quartz and quartzite countertops in homes across Denver.",
    detail:
      "Denver kitchens come in every shape — compact galley kitchens in older homes, open-concept remodels, and new builds with oversized islands. Our team measures each one with digital laser templating, so your countertops fit the space you actually have.",
    areas: ["Berkeley", "Cherry Creek", "LoDo", "LoHi", "RiNo", "Wash Park", "Hilltop"],
    nearby: ["aurora", "lakewood", "centennial"],
    image: "/images/projects/project-7.webp",
  },
  {
    slug: "englewood",
    name: "Englewood",
    county: "Arapahoe County",
    intro:
      "Your countertop shop is right here in Englewood. Visit our showroom on West College Avenue for granite, quartz, quartzite and laminate countertops, with fabrication done in our own shop.",
    detail:
      "Skip the drive from vendor to vendor. At 2101 W College Ave you can compare samples from many brands in one showroom, see countertops and edge profiles on display, and tour our fabrication facility. We've been in business since 2008 and cut with in-house CNC, on both residential and commercial projects. Builders, contractors, developers and designers are welcome too. No appointment is needed on weekdays, though we recommend one.",
    nearby: ["denver", "lakewood", "centennial"],
    image: "/images/projects/project-5.webp",
    seo: {
      title: "Countertops in Englewood, CO | Showroom | Denver Countertops",
      description:
        "Visit our Englewood showroom to compare countertop samples from many brands and tour our shop. Serving homeowners and builders. (720) 645-0151.",
    },
  },
  {
    slug: "aurora",
    name: "Aurora",
    county: "Arapahoe, Adams & Douglas Counties",
    intro:
      "Custom countertops for homes across Aurora — Colorado's third-largest city — laser templated, CNC fabricated and installed by our own team.",
    detail:
      "Whether you're updating an established Aurora home or finishing a new build, we help you choose the right stone, edge and sink, then handle every step from template to install — typically in 7–10 days.",
    nearby: ["denver", "centennial", "thornton"],
    image: "/images/projects/project-9.webp",
  },
  {
    slug: "lakewood",
    name: "Lakewood",
    county: "Jefferson County",
    intro:
      "Granite, quartz and quartzite countertops for Lakewood homes just west of Denver along the foothills — fabricated in our own shop.",
    detail:
      "From kitchen refreshes to full remodels, Lakewood homeowners work directly with our team at every step. We never subcontract, so the people who measure your kitchen are the same team that cuts and installs your stone.",
    nearby: ["denver", "arvada", "centennial"],
    image: "/images/projects/project-5.webp",
  },
  {
    slug: "arvada",
    name: "Arvada",
    county: "Jefferson & Adams Counties",
    intro:
      "From Olde Town Arvada to newer neighborhoods to the west, we design, fabricate and install custom countertops throughout Arvada.",
    detail:
      "Compare samples from many brands and see edge profiles in our showroom, and get your countertops installed by our own crew — most installs are finished in a single day.",
    nearby: ["westminster", "lakewood", "broomfield"],
    image: "/images/projects/project-2.webp",
  },
  {
    slug: "westminster",
    name: "Westminster",
    county: "Adams & Jefferson Counties",
    intro:
      "Custom kitchen, island and vanity countertops for Westminster homes between Denver and Boulder along US-36.",
    detail:
      "We handle the whole job in-house: digital laser templating, CNC fabrication with clean, consistent edges, and professional installation backed by our 1-year workmanship warranty.",
    nearby: ["arvada", "broomfield", "thornton"],
    image: "/images/projects/project-3.webp",
  },
  {
    slug: "thornton",
    name: "Thornton",
    county: "Adams County",
    intro:
      "Granite, quartz and quartzite countertops for Thornton's north-metro neighborhoods — from established homes to brand-new builds.",
    detail:
      "Building or remodeling in Thornton? Our team works with homeowners and contractors alike, with straightforward pricing programs and a typical 7–10 day turnaround from template to install.",
    nearby: ["westminster", "broomfield", "aurora"],
    image: "/images/projects/project-1.webp",
  },
  {
    slug: "centennial",
    name: "Centennial",
    county: "Arapahoe County",
    intro:
      "Custom countertops for Centennial homes in the south metro — just a short drive from our Englewood showroom and shop.",
    detail:
      "Centennial homeowners can stop by our showroom at 2101 W College Ave in Englewood to compare samples from many brands, see edge profile samples and talk through sinks and cutouts with our team.",
    nearby: ["castle-rock", "aurora", "denver"],
    image: "/images/projects/project-6.webp",
  },
  {
    slug: "boulder",
    name: "Boulder",
    county: "Boulder County",
    intro:
      "Custom granite, quartz and quartzite countertops for Boulder homes at the foot of the Flatirons — fabricated and installed by our own team.",
    detail:
      "From statement islands to outdoor kitchens built with sun-safe granite colors, we help Boulder homeowners pick stone that fits how they live, then template, cut and install it in-house.",
    nearby: ["broomfield", "westminster", "arvada"],
    image: "/images/projects/project-11.webp",
  },
  {
    slug: "broomfield",
    name: "Broomfield",
    county: "City and County of Broomfield",
    intro:
      "Kitchen, bath and island countertops for homes across Broomfield, between Denver and Boulder — templated, fabricated and installed in-house.",
    detail:
      "Choose granite, quartz, quartzite or marble, pick from every edge profile, and add a Karran composite or ESI stainless sink. We cut it all on our CNC machines and install it with our own crew.",
    nearby: ["boulder", "westminster", "thornton"],
    image: "/images/projects/project-8.webp",
  },
  {
    slug: "castle-rock",
    name: "Castle Rock",
    county: "Douglas County",
    intro:
      "Custom countertops for Castle Rock homes between Denver and Colorado Springs along I-25 — from kitchens and islands to outdoor living spaces.",
    detail:
      "Castle Rock homeowners get the same in-house process as our metro customers: digital laser templating at your home, CNC fabrication in our shop, and professional installation — typically 7–10 days after template.",
    nearby: ["centennial", "aurora", "denver"],
    image: "/images/projects/project-10.webp",
  },
  {
    slug: "golden",
    name: "Golden",
    county: "Jefferson County",
    intro:
      "Custom granite, quartz and quartzite countertops for Golden homes in the foothills west of Denver, fabricated and installed by our own team.",
    detail:
      "We measure your kitchen with digital laser templating, cut your countertops on our CNC machines and install them with our own crew. We never subcontract, so one team handles your project from template to install.",
    nearby: ["lakewood", "arvada", "boulder"],
    image: "/images/projects/project-2.webp",
  },
  {
    slug: "longmont",
    name: "Longmont",
    county: "Boulder & Weld Counties",
    intro:
      "Kitchen, island and vanity countertops for Longmont homes north of Boulder, templated, fabricated and installed in-house.",
    detail:
      "Choose granite, quartz, quartzite, marble or solid surface, pick your edge profile and sink, and our team takes it from there. Start with our online sketch tool for a ballpark labor estimate, then call us for an exact quote.",
    nearby: ["boulder", "loveland", "broomfield"],
    image: "/images/projects/project-11.webp",
  },
  {
    slug: "loveland",
    name: "Loveland",
    county: "Larimer County",
    intro:
      "Custom countertops for Loveland homes in Northern Colorado, from kitchens and islands to bathroom vanities.",
    detail:
      "Loveland homeowners get the same in-house process as our metro customers: digital laser templating at your home, CNC fabrication in our shop and installation by our own crew.",
    nearby: ["fort-collins", "longmont", "greeley"],
    image: "/images/projects/project-8.webp",
  },
  {
    slug: "fort-collins",
    name: "Fort Collins",
    county: "Larimer County",
    intro:
      "Granite, quartz and quartzite countertops for Fort Collins homes in Northern Colorado, fabricated and installed by our own team.",
    detail:
      "From kitchen updates to full remodels, you work directly with our team at every step. We never subcontract, so the people who measure your kitchen are the same team that cuts and installs your countertops.",
    nearby: ["loveland", "greeley", "longmont"],
    image: "/images/projects/project-3.webp",
  },
  {
    slug: "greeley",
    name: "Greeley",
    county: "Weld County",
    intro:
      "Custom kitchen, island and vanity countertops for Greeley homes in Northern Colorado, templated, fabricated and installed in-house.",
    detail:
      "We work with homeowners, builders and contractors alike. Compare our pricing programs online, sketch your project for a ballpark labor estimate, and call us for an exact quote.",
    nearby: ["loveland", "fort-collins", "longmont"],
    image: "/images/projects/project-1.webp",
  },
  {
    slug: "colorado-springs",
    name: "Colorado Springs",
    county: "El Paso County",
    intro:
      "Custom granite, quartz and quartzite countertops for Colorado Springs homes south of Denver along I-25, fabricated and installed by our own team.",
    detail:
      "Colorado Springs homeowners get the same in-house process as our metro customers: digital laser templating at your home, CNC fabrication in our shop and installation by our own crew.",
    nearby: ["castle-rock", "pueblo", "centennial"],
    image: "/images/projects/project-6.webp",
  },
  {
    slug: "pueblo",
    name: "Pueblo",
    county: "Pueblo County",
    intro:
      "Kitchen, island and vanity countertops for Pueblo homes in Southern Colorado, templated, fabricated and installed in-house.",
    detail:
      "Choose from granite, quartz, quartzite, marble and more, then let one team handle the whole job. We never subcontract, from the first measurement to the final installation.",
    nearby: ["colorado-springs", "castle-rock", "centennial"],
    image: "/images/projects/project-9.webp",
  },
]

export const cityBySlug = (slug?: string) => cities.find((c) => c.slug === slug)
