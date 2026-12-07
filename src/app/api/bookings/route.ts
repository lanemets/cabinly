import { after } from "next/server";
import { processInvoiceJob } from "@/lib/booking/invoice-worker";
import { configuredCalendar } from "@/lib/preview/availability";
import { getPreviewProperty } from "@/lib/preview/property";
import { quoteStay } from "@/lib/preview/quote";
import { bookingRequestConfig, matchesSecret } from "@/lib/booking/config";
import { holdStay } from "@/lib/booking/database";

export async function POST(request: Request) {
  const settings = bookingRequestConfig();
  if (!settings)
    return new Response("Online requests are unavailable.", { status: 503 });

  const form = await request.formData().catch(() => null);
  const value = (name: string) => String(form?.get(name) ?? "").trim();
  const preview = getPreviewProperty(value("slug"));
  if (!preview) return new Response("Property not found.", { status: 404 });
  const { property, config } = preview;

  const invite = value("invite");
  const expectedInvite = process.env.CABINLY_BOOKING_INVITE;
  const validInvite = expectedInvite
    ? matchesSecret(invite, expectedInvite, settings.mode === "record" ? 6 : 24)
    : settings.mode === "record" && invite.length >= 6 && invite.length <= 512;
  if (!validInvite) {
    const checkout = new URL(`/checkout/${property.slug}`, request.url);
    checkout.searchParams.set("checkIn", value("checkIn"));
    checkout.searchParams.set("checkOut", value("checkOut"));
    checkout.searchParams.set("bookingError", "invite");
    return Response.redirect(checkout, 303);
  }

  const id = value("requestId").toLowerCase();
  const email = value("email");
  if (
    !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(
      id,
    ) ||
    email.length > 254 ||
    (settings.mode === "sandbox" &&
      !email.toLowerCase().endsWith("@example.com")) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return new Response(
      "Enter a valid email address and reload the estimate if needed.",
      { status: 400 },
    );
  }

  const dates = { checkIn: value("checkIn"), checkOut: value("checkOut") };

  try {
    // The database exclusion constraint handles live conflicts atomically.
    // Quoting configured blocks here keeps a retry valid even once its own hold exists.
    const quote = await quoteStay(
      property.id,
      config,
      dates,
      new Date(),
      configuredCalendar(config),
    );
    if ("error" in quote) return new Response(quote.error, { status: 400 });

    const accepted = await holdStay({
      id,
      propertyId: property.id,
      dates,
      email,
      quote,
      mode: settings.mode,
    });
    if (!accepted)
      return new Response("Reload the estimate to make a new request.", {
        status: 409,
      });

    const { invoicing } = settings;
    if (invoicing) {
      after(async () => {
        await processInvoiceJob(invoicing, id);
      });
    }
    return Response.redirect(new URL("/booking-requested", request.url), 303);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23P01"
    ) {
      return new Response(
        "Those dates are already held. Choose a different range.",
        { status: 409 },
      );
    }
    return new Response(
      "We could not record your request. Retry using the same form.",
      { status: 503 },
    );
  }
}
