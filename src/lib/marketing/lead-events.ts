import { trackEvent } from "@/lib/analytics";

export type LeadMethod = "whatsapp" | "email" | "form";

export function trackGenerateLead(params: {
  method: LeadMethod;
  lead_type: string;
  source: string;
}): void {
  trackEvent("generate_lead", {
    currency: "INR",
    method: params.method,
    lead_type: params.lead_type,
    lead_source: params.source,
  });
}

export function trackWhatsAppClick(source: string): void {
  trackEvent("whatsapp_click", { lead_source: source });
}
