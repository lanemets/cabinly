import { bookingDatabase } from "./database";

type InvoiceVoidJob = {
  stay_id: string;
  invoice_id: string | null;
  provider_environment: "sandbox" | "live" | null;
};

// This adapter deliberately simulates the Square operation.
function simulateInvoiceVoid(job: InvoiceVoidJob) {
  return job.invoice_id ? "simulated" : "no_invoice";
}

export function processInvoiceVoidJobs() {
  return bookingDatabase().begin(async (sql) => {
    const jobs = await sql<InvoiceVoidJob[]>`
      select stay_id, invoice_id, provider_environment
      from cabinly.invoice_void_jobs
      where processed_at is null
      order by created_at, stay_id
      for update skip locked limit 25
    `;
    for (const job of jobs) {
      const outcome = simulateInvoiceVoid(job);
      await sql`
        update cabinly.invoice_void_jobs
        set processed_at = now(), outcome = ${outcome}
        where stay_id = ${job.stay_id}
      `;
    }
    return jobs.length;
  });
}
