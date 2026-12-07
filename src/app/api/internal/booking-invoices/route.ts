import { invoiceConfig, matchesSecret } from "@/lib/booking/config";
import { processInvoiceJob } from "@/lib/booking/invoice-worker";

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  if (
    !authorization.startsWith("Bearer ") ||
    !matchesSecret(authorization.slice(7), process.env.CABINLY_WORKER_SECRET)
  ) {
    return new Response("Unauthorized.", { status: 401 });
  }
  const settings = invoiceConfig();
  if (!settings)
    return new Response("Invoice processing is disabled.", { status: 503 });

  return Response.json({ processed: await processInvoiceJob(settings) });
}
