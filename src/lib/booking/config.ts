import { createHash, timingSafeEqual } from "node:crypto";
import { bookingDatabaseUrl, bookingMode } from "./database";

export function matchesSecret(value: string, expected: string | undefined) {
  if (!expected || expected.length < 24 || value.length > 512) return false;
  const digest = (input: string) => createHash("sha256").update(input).digest();
  return timingSafeEqual(digest(value), digest(expected));
}

export function bookingRequestConfig() {
  const mode = bookingMode();
  if (
    mode &&
    bookingDatabaseUrl() &&
    (process.env.CABINLY_BOOKING_INVITE?.length ?? 0) >= 24
  ) {
    return { mode };
  }
}

export function invoiceConfig() {
  const settings = bookingRequestConfig();
  if (!settings || settings.mode === "record") return;
  const { mode } = settings;
  const prefix = mode === "sandbox" ? "SQUARE_SANDBOX" : "SQUARE_LIVE";
  const accessToken = process.env[`${prefix}_ACCESS_TOKEN`];
  const locationId = process.env[`${prefix}_LOCATION_ID`];
  if (
    !accessToken ||
    !locationId ||
    (process.env.CABINLY_WORKER_SECRET?.length ?? 0) < 24
  ) {
    return;
  }
  return { mode, accessToken, locationId };
}
