import { createContext, useContext, useState, type ReactNode } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { STANDARD_RATE } from "@/data/site"
import { ADD_ONS, FABRICATION_RATE, INSTALLATION_RATE, EMPTY_ADD_ONS, CUSTOMER_DIMENSIONS_NOTE, MATERIAL_PRICE_NOTE, calculateEstimate, usd, type AddOnId, type AddOnQuantities, type EstimateProgram } from "@/lib/estimate"
import { trackEvent } from "@/lib/analytics"
import { cn } from "@/lib/utils"

type EstimateContextValue = {
  program: EstimateProgram
  quantities: AddOnQuantities
  includeTemplate: boolean
  setIncludeTemplate: (selected: boolean) => void
  includeInstallation: boolean
  setIncludeInstallation: (selected: boolean) => void
  selectProgram: (program: EstimateProgram, tool: string) => void
  setQuantity: (id: AddOnId, value: number) => void
}
const EstimateContext = createContext<EstimateContextValue | null>(null)

export function EstimateProvider({ children }: { children: ReactNode }) {
  const [program, setProgram] = useState<EstimateProgram>("standard")
  const [quantities, setQuantities] = useState<AddOnQuantities>({ ...EMPTY_ADD_ONS })
  const [includeTemplate, setIncludeTemplate] = useState(true)
  const [includeInstallation, setIncludeInstallation] = useState(true)
  return <EstimateContext.Provider value={{
    program,
    quantities,
    includeTemplate,
    setIncludeTemplate,
    includeInstallation,
    setIncludeInstallation,
    selectProgram: (next, tool) => {
      setProgram(next)
      trackEvent("estimate_program_selected", { program: next === "standard" ? "Standard" : "Build Your Own", tool })
    },
    setQuantity: (id, value) => setQuantities((current) => ({ ...current, [id]: Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0 })),
  }}>{children}</EstimateContext.Provider>
}

export function useEstimate() {
  const value = useContext(EstimateContext)
  if (!value) throw new Error("Estimate controls must be inside EstimateProvider")
  return value
}

export function ProgramSelector({ tool }: { tool: string }) {
  const { program, selectProgram } = useEstimate()
  return <div className="mt-8 grid grid-cols-2 gap-2 rounded-sm bg-stone-100 p-1" role="radiogroup" aria-label={`${tool === "sketch" ? "Sketch" : "Ballpark"} program`}>
    {(["standard", "byo"] as const).map((value) => <button
      type="button"
      key={value}
      role="radio"
      aria-checked={program === value}
      onClick={() => selectProgram(value, tool)}
      onKeyDown={(event) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
          event.preventDefault()
          const next = event.key === "Home" ? "standard" : event.key === "End" ? "byo" : value === "standard" ? "byo" : "standard"
          selectProgram(next, tool)
          const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button")
          buttons?.[next === "standard" ? 0 : 1].focus()
        }
      }}
      tabIndex={program === value ? 0 : -1}
      className={cn("min-h-11 rounded-[3px] px-2 py-2 text-xs font-semibold tracking-wider uppercase transition-colors", program === value ? "bg-navy-800 text-white shadow" : "text-navy-900 hover:bg-white")}
    >{value === "standard" ? `Standard · $${STANDARD_RATE}/sf` : `Build Your Own · from $${FABRICATION_RATE}/sf`}</button>)}
  </div>
}

export function AddOnOptions({ tool }: { tool: string }) {
  const { program, quantities, setQuantity, includeTemplate, setIncludeTemplate, includeInstallation, setIncludeInstallation } = useEstimate()
  if (program !== "byo") return null
  return <fieldset className="mt-6 divide-y divide-stone-200 border-y border-stone-200 animate-in fade-in slide-in-from-top-2">
    <legend className="sr-only">Build Your Own add-ons</legend>
    <label className="flex items-center justify-between gap-4 py-3 text-sm font-medium text-navy-900">
      <span>Template appointment<span className="block text-xs font-normal text-muted-foreground">$250 · Optional</span><span className="mt-1 block text-xs font-normal text-muted-foreground">You may decline this appointment if you are certain of your dimensions and will supply them yourself. {CUSTOMER_DIMENSIONS_NOTE}</span></span>
      <input type="checkbox" checked={includeTemplate} onChange={(event) => setIncludeTemplate(event.currentTarget.checked)} aria-label="Template appointment: $250, optional" className="size-4 shrink-0 accent-navy-800" />
    </label>
    <label className="flex items-center justify-between gap-4 py-3 text-sm font-medium text-navy-900">
      <span>Installation<span className="block text-xs font-normal text-muted-foreground">${INSTALLATION_RATE}/sq ft · Uncheck if you only need fabrication</span></span>
      <input type="checkbox" checked={includeInstallation} onChange={(event) => setIncludeInstallation(event.currentTarget.checked)} aria-label="Installation: $12 per square foot, uncheck for fabrication only" className="size-4 shrink-0 accent-navy-800" />
    </label>
    {ADD_ONS.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 py-3">
      <div>
        <label htmlFor={`${tool}-${item.id}`} className="text-sm font-medium text-navy-900">{item.label}</label>
        <p className="text-xs text-muted-foreground">{usd(item.price)} {item.unit}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1 rounded-sm border border-stone-200 bg-white">
        <Button type="button" variant="ghost" size="icon" aria-label={`Fewer ${item.label}`} disabled={quantities[item.id] === 0} onClick={() => setQuantity(item.id, quantities[item.id] - 1)}><Minus /></Button>
        <input id={`${tool}-${item.id}`} type="number" min="0" step="1" inputMode="numeric" value={quantities[item.id]}
          onChange={(event) => setQuantity(item.id, event.currentTarget.valueAsNumber)}
          className="w-10 bg-white text-center text-sm font-semibold text-navy-900 tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
        <Button type="button" variant="ghost" size="icon" aria-label={`More ${item.label}`} onClick={() => setQuantity(item.id, quantities[item.id] + 1)}><Plus /></Button>
      </div>
    </div>)}
    <p className="py-3 text-sm text-navy-900">Removal of old countertops<span className="block text-xs text-muted-foreground">Priced after visit · Not included in total</span></p>
  </fieldset>
}

export function EstimateNotes({ className }: { className: string }) {
  const { program, includeTemplate } = useEstimate()
  if (program !== "byo") return null
  return <>
    <p className={className}>{MATERIAL_PRICE_NOTE}</p>
    {!includeTemplate && <p className={className}>{CUSTOMER_DIMENSIONS_NOTE}</p>}
  </>
}

export function EstimateBreakdown({ sqft }: { sqft: number }) {
  const { program, quantities, includeTemplate, includeInstallation } = useEstimate()
  const estimate = calculateEstimate(sqft, program, quantities, includeTemplate, includeInstallation)
  return <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 text-sm text-white/75 tabular-nums">
    <dt>{sqft} sq ft × {usd(estimate.rate)}/sq ft</dt><dd>{usd(estimate.labor)}</dd>
    {estimate.extras.map((item) => <div className="contents" key={item.label}><dt>{item.label}</dt><dd>{usd(item.amount)}</dd></div>)}
    <dt className="border-t border-white/20 pt-2 font-semibold text-white">Total</dt><dd className="border-t border-white/20 pt-2 font-semibold text-white">{usd(estimate.total)}</dd>
  </dl>
}
