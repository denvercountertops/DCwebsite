// Brands shown on the Materials page. `logo` matches a name in partnerLogos; brands without one show as text.
export type SurfaceBrand = { name: string; line: string; url: string; logo?: string }

const stoneCollection = (slug: string) => `https://www.thestonecollection.com/products/${slug}/`

export const quartzBrands: SurfaceBrand[] = [
  { name: "Cambria", line: "Cambria Quartz", logo: "Cambria", url: "https://www.cambriausa.com/quartz-countertops/quartz-colors" },
  { name: "Arizona Tile", line: "Della Terra Quartz", logo: "Arizona Tile", url: "https://www.arizonatile.com/products/slab/della-terra-quartz/" },
  { name: "Silestone", line: "Silestone by Cosentino", logo: "Silestone", url: "https://www.cosentino.com/usa/silestone/" },
  { name: "MSI", line: "Q Quartz", logo: "Q Premium Natural Quartz by MSI", url: "https://www.msisurfaces.com/mineral-surfaces/q-colors/" },
  { name: "Daltile", line: "ONE Quartz Surfaces", logo: "Daltile", url: "https://www.daltile.com/countertops-product-category/ONE-Quartz-Surfaces" },
  { name: "Dorado Surfaces", line: "NuStone Quartz", logo: "Dorado", url: "https://doradosurfaces.com/quartz/" },
  { name: "LX Hausys", line: "Viatera Quartz", url: "https://www.lxhausys.com/us/products/viatera-quartz-surface/viatera-finder" },
  { name: "Caesarstone", line: "Caesarstone Quartz", url: stoneCollection("caesarstone-quartz") },
  { name: "Diresco", line: "Diresco Quartz", url: stoneCollection("diresco") },
  { name: "Earth Elements", line: "Earth Elements Quartz", url: stoneCollection("earth-elements") },
  { name: "Pure Surfaces", line: "Pure Surfaces Quartz", url: stoneCollection("pure-surfaces") },
]

export const porcelainBrands: SurfaceBrand[] = [
  { name: "Daltile", line: "Panoramic Porcelain Surfaces", logo: "Daltile", url: "https://www.daltile.com/countertops-product-category/panoramic-porcelain-surfaces" },
  { name: "Arizona Tile", line: "Della Terra Porcelain", logo: "Arizona Tile", url: "https://www.arizonatile.com/products/slab/della-terra-porcelain-slabs/" },
  { name: "Dorado Surfaces", line: "Infinity Porcelain", logo: "Dorado", url: "https://doradosurfaces.com/" },
  { name: "Cosentino", line: "Dekton", url: "https://www.cosentino.com/usa/dekton/" },
  { name: "Neolith", line: "Neolith Sintered Stone", url: "https://www.neolith.com/" },
  { name: "Caesarstone", line: "Caesarstone Porcelain", url: stoneCollection("caesarstone-porcelain") },
  { name: "Nautilo", line: "Nautilo Porcelain", url: stoneCollection("nautilo-porcelain") },
]

export const solidSurfaceBrands: SurfaceBrand[] = [
  { name: "Corian", line: "Corian Solid Surface", url: "https://www.corian.com/en-us/colors/view-all-colors.html" },
  { name: "LX Hausys", line: "HIMACS Solid Surface", url: "https://www.lxhausys.com/us/products/himacs-solid-surface" },
  { name: "Hyundai L&C", line: "Hanex Solid Surfaces", url: "https://hyundailncusa.com/hanex-solid-surfaces-colors" },
]

export const otherSurfaces: SurfaceBrand[] = [
  { name: "Lundhs", line: "Lundhs Real Stone", url: stoneCollection("lundhs-real-stone") },
  { name: "Sicis Vetrite", line: "Large-format glass slabs", url: stoneCollection("sicis-vetrite") },
  { name: "Vetrazzo", line: "Recycled glass slabs", url: stoneCollection("vetrazzo") },
]

export const otherNaturalStone: { name: string; slug: string }[] = [
  { name: "Dolomite", slug: "dolomite" },
  { name: "Limestone", slug: "limestone" },
  { name: "Onyx", slug: "onyx" },
  { name: "Sandstone", slug: "sandstone" },
  { name: "Semiprecious stone", slug: "semiprecious-stone" },
  { name: "Travertine", slug: "travertine" },
].map((s) => ({ ...s, slug: stoneCollection(s.slug) }))
