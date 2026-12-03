type AnalyticsEvent = "sketch_started" | "estimate_program_selected" | "exact_price_clicked" | "chatbot_nudge_shown" | "chatbot_nudge_replied"
type EventParameters = Record<string, string | number>

// No analytics service is installed yet. Connect GA4 or a GTM container to collect
// these events. Never send sketch dimensions, quote messages, or contact details.
export function trackEvent(name: AnalyticsEvent, parameters: EventParameters = {}) {
  if (typeof window === "undefined") return
  const analyticsWindow = window as Window & {
    gtag?: (command: "event", name: string, parameters: EventParameters) => void
    dataLayer?: Array<Record<string, unknown>>
  }
  try {
    if (typeof analyticsWindow.gtag === "function") analyticsWindow.gtag("event", name, parameters)
    else if (analyticsWindow.dataLayer) analyticsWindow.dataLayer.push({ event: name, ...parameters })
    // Also provides a local inspection hook without claiming analytics was collected.
    window.dispatchEvent(new CustomEvent("dc:analytics", { detail: { event: name, ...parameters } }))
  } catch {
    // Analytics must never interrupt drawing or opening a quote.
  }
}

let sketchStarted = false
export function trackSketchStarted() {
  if (sketchStarted) return
  sketchStarted = true
  try {
    if (sessionStorage.getItem("dc-sketch-started")) return
    sessionStorage.setItem("dc-sketch-started", "1")
  } catch { /* In-memory guard still works when storage is unavailable. */ }
  trackEvent("sketch_started", { tool: "sketch" })
}
