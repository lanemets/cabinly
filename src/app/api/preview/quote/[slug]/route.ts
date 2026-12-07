import { bookingCalendar } from "@/lib/booking/database";
import { configuredCalendar } from "@/lib/preview/availability";
import { NextResponse, type NextRequest } from "next/server";
import { getPreviewProperty } from "@/lib/preview/property";
import { readDates } from "@/lib/preview/dates";
import { quoteStay } from "@/lib/preview/quote";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const preview = getPreviewProperty(slug);
  if (!preview) return new NextResponse(null, { status: 404 });

  const search = request.nextUrl.searchParams;
  const dateValue = (key: string) =>
    search.getAll(key).length === 1
      ? (search.get(key) ?? undefined)
      : undefined;
  const dates = readDates({
    checkIn: dateValue("checkIn"),
    checkOut: dateValue("checkOut"),
  });
  const quote = await quoteStay(
    preview.property.id,
    preview.config,
    dates,
    new Date(),
    bookingCalendar(configuredCalendar(preview.config)),
  );
  return NextResponse.json(quote, { status: "error" in quote ? 400 : 200 });
}
