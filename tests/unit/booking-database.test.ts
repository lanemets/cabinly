import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  bookingDatabase,
  databaseCalendar,
  holdStay,
  type BookingQuote,
} from "@/lib/booking/database";
import { processInvoiceJob } from "@/lib/booking/invoice-worker";

const url = process.env.CABINLY_TEST_DATABASE_URL;
const quote: BookingQuote = {
  nights: 2,
  accommodation: 50000,
  cleaning: 3000,
  taxes: [
    { label: "Maryland sales and use tax", basisPoints: 600, cents: 3180 },
    {
      label: "Garrett County accommodation tax",
      basisPoints: 800,
      cents: 4240,
    },
  ],
  total: 60420,
  availability: "unverified",
};
const settings = {
  mode: "sandbox",
  accessToken: "test",
  locationId: "test",
} as const;

function request(
  propertyId: string,
  checkIn = "2027-05-14",
  checkOut = "2027-05-16",
) {
  return {
    id: randomUUID(),
    propertyId,
    dates: { checkIn, checkOut },
    email: "guest@example.com",
    quote,
    mode: "sandbox" as const,
  };
}

describe.skipIf(!url)("booking against disposable PostgreSQL", () => {
  beforeAll(async () => {
    const target = new URL(url!);
    if (
      !["127.0.0.1", "localhost", "[::1]"].includes(target.hostname) ||
      target.pathname !== "/cabinly_test"
    ) {
      throw new Error("Use a disposable, loopback cabinly_test database.");
    }
    vi.stubEnv("CABINLY_DATABASE_URL", url);
    await bookingDatabase().unsafe(
      await readFile("supabase/migrations/20261207000000_booking.sql", "utf8"),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  afterAll(async () => {
    if (process.env.CABINLY_DATABASE_URL === url && url)
      await bookingDatabase().end();
    vi.unstubAllEnvs();
  });

  it("commits one hold and one invoice job for concurrent overlapping requests", async () => {
    const left = request("overlap");
    const right = request("overlap");
    const results = await Promise.allSettled([holdStay(left), holdStay(right)]);
    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1);
    expect(
      results.find((result) => result.status === "rejected"),
    ).toMatchObject({
      reason: { code: "23P01" },
    });
    const winner = results[0].status === "fulfilled" ? left : right;
    await expect(holdStay(winner)).resolves.toBe(true);
    const sql = bookingDatabase();
    const jobs = await sql`select j.stay_id from cabinly.invoice_jobs j
      join cabinly.stays s on s.id = j.stay_id where s.property_id = 'overlap'`;
    expect(jobs).toEqual([{ stay_id: winner.id }]);
    await expect(
      holdStay(request("overlap", "2027-05-16", "2027-05-18")),
    ).resolves.toBe(true);
  });

  it("reconciles a lost publish response and cancels before releasing at expiry", async () => {
    const stay = request("invoice");
    await holdStay(stay);
    const sql = bookingDatabase();
    let published = false;
    let canceled = false;
    let publishCalls = 0;
    const square = vi.fn(async (input: string, options: RequestInit) => {
      expect(new URL(input).hostname).toBe("connect.squareupsandbox.com");
      const path = new URL(input).pathname;
      if (path === "/v2/customers")
        return Response.json({ customer: { id: "customer" } });
      if (path === "/v2/orders")
        return Response.json({
          order: {
            id: "order",
            total_money: { amount: 60420, currency: "USD" },
          },
        });
      if (path === "/v2/invoices")
        return Response.json({
          invoice: { id: "invoice", version: 0, status: "DRAFT" },
        });
      if (path === "/v2/invoices/invoice/publish") {
        publishCalls++;
        expect(JSON.parse(String(options.body)).idempotency_key).toBe(
          stay.id + "-publish",
        );
        published = true;
        throw new Error("connection dropped after Square committed");
      }
      if (path === "/v2/invoices/invoice/cancel") {
        expect(await databaseCalendar.blockedRanges("invoice")).toEqual([
          stay.dates,
        ]);
        canceled = true;
        return Response.json({
          invoice: { id: "invoice", version: 2, status: "CANCELED" },
        });
      }
      if (path === "/v2/invoices/invoice" && published) {
        return Response.json({
          invoice: { id: "invoice", version: 1, status: "UNPAID" },
        });
      }
      throw new Error(`Unexpected Square path ${path}`);
    });
    vi.stubGlobal("fetch", square);
    expect(await processInvoiceJob(settings, stay.id)).toBe(true);
    await sql`update cabinly.invoice_jobs set run_after = now() where stay_id = ${stay.id}`;
    expect(await processInvoiceJob(settings, stay.id)).toBe(true);
    const [job] =
      await sql`select invoice_id, published_at from cabinly.invoice_jobs where stay_id = ${stay.id}`;
    expect(job).toMatchObject({
      invoice_id: "invoice",
      published_at: expect.any(Date),
    });
    expect(publishCalls).toBe(1);
    await sql`update cabinly.stays set hold_until = now() - interval '1 second' where id = ${stay.id}`;
    await sql`update cabinly.invoice_jobs set run_after = now() where stay_id = ${stay.id}`;
    expect(await processInvoiceJob(settings, stay.id)).toBe(true);
    expect(canceled).toBe(true);
    await expect(databaseCalendar.blockedRanges("invoice")).resolves.toEqual(
      [],
    );
  });
});
