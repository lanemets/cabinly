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
  const dates = { checkIn: value("checkIn"), checkOut: value("checkOut") };

  function checkoutError(
    error: "invite" | "email" | "sandbox-email" | "request",
  ) {
    const checkout = new URL(`/checkout/${property.slug}`, request.url);
    checkout.search = new URLSearchParams({
      ...dates,
      bookingError: error,
    }).toString();
    return Response.redirect(checkout, 303);
  }

  const invite = value("invite");
  const expectedInvite = process.env.CABINLY_BOOKING_INVITE;
  const validInvite = expectedInvite
    ? matchesSecret(invite, expectedInvite, settings.mode === "live" ? 24 : 6)
    : settings.mode !== "live" && invite.length >= 6 && invite.length <= 512;
  if (!validInvite) return checkoutError("invite");

  const id = value("requestId").toLowerCase();
  if (
    !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(
      id,
    )
  ) {
    return checkoutError("request");
  }
  const email = value("email");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return checkoutError("email");
  }
  if (
    settings.mode === "sandbox" &&
    !email.toLowerCase().endsWith("@example.com")
  ) {
    return checkoutError("sandbox-email");
  }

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
