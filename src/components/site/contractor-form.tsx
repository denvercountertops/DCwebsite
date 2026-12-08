import { useState, type FormEvent } from "react"
import { CheckCircle2, Loader2, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { business, FORM_ENDPOINT } from "@/data/site"
import { contractorPrograms, contractorTrades } from "@/data/contractors"

type Status = "idle" | "sending" | "sent" | "offline" | "error"

// Sends to the same destination as the quote form (FORM_ENDPOINT), tagged as a contractor application.
export function ContractorForm() {
  const [status, setStatus] = useState<Status>("idle")
  const [trade, setTrade] = useState("")
  const [program, setProgram] = useState("")
  const [tradeMissing, setTradeMissing] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!trade) {
      setTradeMissing(true)
      return
    }
    const form = new FormData(e.currentTarget)
    const fullName = String(form.get("name") ?? "").trim()
    const [firstName, ...rest] = fullName.split(/\s+/)
    const field = (key: string) => String(form.get(key) ?? "").trim()
    const payload = new URLSearchParams({
      full_name: fullName,
      first_name: firstName ?? "",
      last_name: rest.join(" "),
      company_name: field("company"),
      phone: field("phone"),
      email: field("email"),
      website: field("website"),
      trade,
      program_interest: program || "Not sure yet",
      expected_volume: field("volume"),
      past_work: field("pastWork"),
      message: `Contractor application. Company: ${field("company")}. Trade: ${trade}. Program: ${program || "Not sure yet"}. Expected volume: ${field("volume")}. Past work: ${field("pastWork")}`,
      source: "denvercounter.com contractor application",
      page: window.location.href,
    })
    if (!FORM_ENDPOINT) {
      setStatus("offline")
      return
    }
    setStatus("sending")
    try {
      // GoHighLevel inbound webhooks don't send CORS headers, so post as a simple no-cors request.
      await fetch(FORM_ENDPOINT, { method: "POST", mode: "no-cors", body: payload })
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <CheckCircle2 className="size-12 text-navy-600" />
        <h3 className="font-heading text-2xl text-navy-900">Thank you!</h3>
        <p className="text-muted-foreground">
          We received your application and will be in touch. Need us sooner? Call{" "}
          <a href={business.phoneHref} className="font-semibold underline">{business.phone}</a>.
        </p>
      </div>
    )
  }

  const fieldCls = "h-11 rounded-sm bg-white"

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-1.5">
        <Label htmlFor="c-name" className="text-navy-900">Your name</Label>
        <Input id="c-name" name="name" required autoComplete="name" className={fieldCls} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="c-company" className="text-navy-900">Company name</Label>
        <Input id="c-company" name="company" required autoComplete="organization" className={fieldCls} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="c-phone" className="text-navy-900">Phone</Label>
        <Input id="c-phone" name="phone" type="tel" required autoComplete="tel" className={fieldCls} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="c-email" className="text-navy-900">Email</Label>
        <Input id="c-email" name="email" type="email" required autoComplete="email" className={fieldCls} />
      </div>
      <div className="grid gap-1.5">
        <Label id="c-trade-label" className="text-navy-900">Type of business</Label>
        <Select value={trade} onValueChange={(v) => { setTrade(v); setTradeMissing(false) }}>
          <SelectTrigger aria-labelledby="c-trade-label" aria-invalid={tradeMissing || undefined} className={`${fieldCls} w-full data-[size=default]:h-11`}>
            <SelectValue placeholder="Choose one" />
          </SelectTrigger>
          <SelectContent>
            {contractorTrades.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        {tradeMissing && <p role="alert" className="text-xs text-brand-red">Please choose your type of business.</p>}
      </div>
      <div className="grid gap-1.5">
        <Label id="c-program-label" className="text-navy-900">Program you&apos;re interested in</Label>
        <Select value={program} onValueChange={setProgram}>
          <SelectTrigger aria-labelledby="c-program-label" className={`${fieldCls} w-full data-[size=default]:h-11`}>
            <SelectValue placeholder="Not sure yet" />
          </SelectTrigger>
          <SelectContent>
            {contractorPrograms.map((p) => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
            <SelectItem value="Not sure yet">Not sure yet</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="c-website" className="text-navy-900">Website or social page <span className="font-normal text-muted-foreground">(optional)</span></Label>
        <Input id="c-website" name="website" autoComplete="url" className={fieldCls} />
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="c-volume" className="text-navy-900">Expected volume per year</Label>
        <Input id="c-volume" name="volume" required placeholder="For example: number of kitchens, projects or square feet" className={fieldCls} />
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="c-past" className="text-navy-900">Tell us about work you&apos;ve done</Label>
        <Textarea id="c-past" name="pastWork" rows={4} placeholder="Types of projects, how many per year, who you used before…" className="rounded-sm bg-white" />
      </div>

      {status === "offline" && (
        <p role="status" className="rounded-sm border border-brand-red/30 bg-brand-red/10 p-3 text-sm sm:col-span-2">
          Online applications aren&apos;t connected yet. Please call us at{" "}
          <a href={business.phoneHref} className="font-semibold underline">{business.phone}</a> and we&apos;ll get you set up.
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="rounded-sm border border-brand-red/30 bg-brand-red/10 p-3 text-sm sm:col-span-2">
          Something went wrong sending your application. Please call{" "}
          <a href={business.phoneHref} className="font-semibold underline">{business.phone}</a>.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <Button
          type="submit"
          disabled={status === "sending"}
          className="h-12 rounded-sm bg-brand-red px-3 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:bg-brand-red-dark sm:px-8 sm:tracking-[0.2em]"
        >
          {status === "sending" && <Loader2 className="animate-spin" />}
          Apply to partner with us
        </Button>
        <a href={business.phoneHref} className="inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap text-navy-800 hover:text-navy-600">
          <Phone className="size-4" /> or call {business.phone}
        </a>
      </div>
    </form>
  )
}
