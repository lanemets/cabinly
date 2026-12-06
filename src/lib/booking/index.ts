import type { BookingConfiguration } from "@/types";
export type BookingAction =
  | { kind: "unavailable" }
  | { kind: "preview" }
  | { kind: "hosted"; url: string }
  | { kind: "embed"; widgetId: string; propertyId: string; url: string };
export interface BookingProvider {
  resolve(config: BookingConfiguration): BookingAction;
}
export function safeBookingUrl(raw: string) {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.username && !u.password
      ? u.toString()
      : null;
  } catch {
    return null;
  }
}
const hosted: BookingProvider = {
  resolve(c) {
    if (c.provider === "demo" || c.provider === "cabinly-preview") return { kind: "unavailable" };
    const url = safeBookingUrl(c.mode === "hosted" ? c.url : c.hostedUrl);
    if (!url) return { kind: "unavailable" };
    if (c.mode === "embed") {
      if (!/^[a-zA-Z0-9-]+$/.test(c.widgetId) || !/^\d+$/.test(c.propertyId))
        return { kind: "unavailable" };
      return {
        kind: "embed",
        widgetId: c.widgetId,
        propertyId: c.propertyId,
        url,
      };
    }
    return { kind: "hosted", url };
  },
};
const providers: Record<BookingConfiguration["provider"], BookingProvider> = {
  demo: { resolve: () => ({ kind: "unavailable" }) },
  "cabinly-preview": { resolve: () => ({ kind: "preview" }) },
  ownerrez: hosted,
  hospitable: hosted,
};
export const getBookingAction = (c: BookingConfiguration) =>
  providers[c.provider].resolve(c);
