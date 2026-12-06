export type AnalyticsEvent = {
  event: "property_view" | "booking_click";
  propertyId: string;
};
/** Local event seam only. No network or persistent storage; vendor listeners must require consent. */
export function track(event: AnalyticsEvent) {
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("cabinly:analytics", { detail: event }),
    );
}
export const campaignKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;
