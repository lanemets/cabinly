import { createHash, timingSafeEqual } from "node:crypto";
import { bookingDatabaseUrl, type BookingMode } from "./database";

export function matchesSecret(
  value: string,
  expected: string | undefined,
  minimumLength = 24,
) {
  if (!expected || expected.length < minimumLength || value.length > 512)
    return false;
  return secretsEqual(value, expected);
}

export function secretsEqual(value: string, expected: string) {
  const digest = (input: string) => createHash("sha256").update(input).digest();
  return timingSafeEqual(digest(value), digest(expected));
}

export function bookingRequestConfig() {
  if (bookingDatabaseUrl()) {
    const invoicing = invoiceConfig();
    return { mode: invoicing?.mode ?? ("record" as const), invoicing };
  }
}

export function invoiceConfig():
  | {
      mode: Exclude<BookingMode, "record">;
      accessToken: string;
      locationId: string;
    }
  | undefined {
  if (process.env.CABINLY_INVOICING_ENABLED !== "true") return;

  const mode = process.env.CABINLY_SQUARE_INVOICE_ENV || "sandbox";
  if (!bookingDatabaseUrl() || (mode !== "sandbox" && mode !== "live")) return;
  const prefix = mode === "sandbox" ? "SQUARE_SANDBOX" : "SQUARE_LIVE";
  const accessToken = process.env[`${prefix}_ACCESS_TOKEN`];
  const locationId = process.env[`${prefix}_LOCATION_ID`];
  if (!accessToken || !locationId) return;
  if (
    mode === "live" &&
    ((process.env.CABINLY_BOOKING_INVITE?.length ?? 0) < 24 ||
      (process.env.CABINLY_WORKER_SECRET?.length ?? 0) < 24)
  ) {
    return;
  }
  return { mode, accessToken, locationId };
}
