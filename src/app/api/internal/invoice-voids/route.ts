import { matchesSecret } from "@/lib/booking/config";
import { processInvoiceVoidJobs } from "@/lib/booking/invoice-void-worker";

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  if (
    !authorization.startsWith("Bearer ") ||
    !matchesSecret(authorization.slice(7), process.env.CABINLY_WORKER_SECRET)
  ) {
    return new Response("Unauthorized.", { status: 401 });
  }
  return Response.json({ processed: await processInvoiceVoidJobs() });
}
