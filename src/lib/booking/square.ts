import type { invoiceConfig } from "./config";

export type InvoiceSettings = NonNullable<ReturnType<typeof invoiceConfig>>;

export type SquareInvoice = {
  id: string;
  status: string;
  version: number;
};

export async function squareRequest<Result>(
  settings: InvoiceSettings,
  path: string,
  body?: object,
  method = body ? "POST" : "GET",
): Promise<Result> {
  const host =
    settings.mode === "sandbox"
      ? "https://connect.squareupsandbox.com"
      : "https://connect.squareup.com";
  const response = await fetch(host + "/v2" + path, {
    method,
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
    headers: {
      Authorization: `Bearer ${settings.accessToken}`,
      "Square-Version": "2026-11-18",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`Square returned HTTP ${response.status}.`);
  }
  return (await response.json()) as Result;
}

export function squareInvoice(settings: InvoiceSettings, id: string) {
  return squareRequest<{ invoice: SquareInvoice }>(
    settings,
    "/invoices/" + encodeURIComponent(id),
  );
}
