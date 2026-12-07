import { STANDARD_RATE } from "../data/site.ts"

export type EstimateProgram = "standard" | "byo"
export const FABRICATION_RATE = 18
export const INSTALLATION_RATE = 12
export const BYO_RATE = FABRICATION_RATE + INSTALLATION_RATE
export const TEMPLATE_FEE = 250
export const MATERIAL_PRICE_NOTE = "Material is separate from this labor estimate. Material cost can range from $0 when you supply your own material or receive it through a promotion, up to the full price of your selected slab. Remnant and slab prices vary with your selection."
export const CUSTOMER_DIMENSIONS_NOTE = "If you decline the template appointment and supply your own dimensions, you are responsible for any measurement mistakes and the cost of resulting modifications or remakes."
export const ESTIMATE_DISCLAIMER = "This is a ballpark for the labor portion only (fabrication and installation), for informational purposes. Material is not included. You're welcome to add the material of your choice, and material prices vary depending on the type of stone. Your exact price is confirmed after your template appointment."

export const ADD_ONS = [
  { id: "undermount", label: "Undermount sink fabrication", price: 200, unit: "each" },
  { id: "veinMatching", label: "Vein matching", price: 200, unit: "per slab" },
  { id: "cutout", label: "Sink or cooktop cutout", price: 150, unit: "each" },
  { id: "vanity", label: "Vanity sink fabrication", price: 150, unit: "each" },
  { id: "attachment", label: "Sink attachment", price: 80, unit: "each" },
] as const
export type AddOnId = typeof ADD_ONS[number]["id"]
export type AddOnQuantities = Record<AddOnId, number>
export const EMPTY_ADD_ONS: AddOnQuantities = { undermount: 0, veinMatching: 0, cutout: 0, vanity: 0, attachment: 0 }
export const programName = (program: EstimateProgram) => program === "standard" ? "Standard Service" : "Build Your Own"
export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

export function estimateDisclaimer(program: EstimateProgram, includeTemplate: boolean, includeInstallation = true) {
  let text = ESTIMATE_DISCLAIMER
  if (program === "byo" && !includeTemplate) text = text.replace("after your template appointment", "after your supplied dimensions and project details are reviewed")
  if (program === "byo" && !includeInstallation) text = text.replace("(fabrication and installation)", "(fabrication only)")
  return text
}

export function calculateEstimate(sqft: number, program: EstimateProgram, quantities: AddOnQuantities, includeTemplate = true, includeInstallation = true) {
  const rate = program === "standard" ? STANDARD_RATE : FABRICATION_RATE + (includeInstallation ? INSTALLATION_RATE : 0)
  const labor = Math.round(sqft * rate)
  const extras = program === "byo" ? [
    ...(includeTemplate ? [{ label: "Template appointment", amount: TEMPLATE_FEE }] : []),
    ...ADD_ONS.filter((item) => quantities[item.id] > 0).map((item) => ({
      label: `${item.label}: ${quantities[item.id]} × ${usd(item.price)}`,
      amount: quantities[item.id] * item.price,
    })),
  ] : []
  return { rate, labor, extras, total: labor + extras.reduce((sum, item) => sum + item.amount, 0) }
}

export function estimateSummary(sqft: number, program: EstimateProgram, quantities: AddOnQuantities, includeTemplate = true, includeInstallation = true) {
  const estimate = calculateEstimate(sqft, program, quantities, includeTemplate, includeInstallation)
  return `${programName(program)}: ${sqft} sq ft × ${usd(estimate.rate)} = ${usd(estimate.labor)}${estimate.extras.map((item) => `; ${item.label}: ${usd(item.amount)}`).join("")}; total ${usd(estimate.total)} labor. Material not included.${program === "byo" && !includeTemplate ? ` Template appointment declined; customer will supply dimensions. ${CUSTOMER_DIMENSIONS_NOTE}` : ""}${program === "byo" && !includeInstallation ? " Fabrication only; installation not included." : ""}${program === "byo" ? " Removal of old countertops: priced after visit, not included in total." : ""}`
}
