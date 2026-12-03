import { STANDARD_RATE } from "../data/site.ts"

export type EstimateProgram = "standard" | "byo"
export const BYO_RATE = 18 + 12
export const TEMPLATE_FEE = 250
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

export function calculateEstimate(sqft: number, program: EstimateProgram, quantities: AddOnQuantities) {
  const rate = program === "standard" ? STANDARD_RATE : BYO_RATE
  const labor = Math.round(sqft * rate)
  const extras = program === "byo" ? [
    { label: "Template appointment (required)", amount: TEMPLATE_FEE },
    ...ADD_ONS.filter((item) => quantities[item.id] > 0).map((item) => ({
      label: `${item.label}: ${quantities[item.id]} × ${usd(item.price)}`,
      amount: quantities[item.id] * item.price,
    })),
  ] : []
  return { rate, labor, extras, total: labor + extras.reduce((sum, item) => sum + item.amount, 0) }
}

export function estimateSummary(sqft: number, program: EstimateProgram, quantities: AddOnQuantities) {
  const estimate = calculateEstimate(sqft, program, quantities)
  return `${programName(program)}: ${sqft} sq ft × ${usd(estimate.rate)} = ${usd(estimate.labor)}${estimate.extras.map((item) => `; ${item.label}: ${usd(item.amount)}`).join("")}; total ${usd(estimate.total)} labor. Material not included.${program === "byo" ? " Removal of old countertops: priced after visit, not included in total." : ""}`
}
