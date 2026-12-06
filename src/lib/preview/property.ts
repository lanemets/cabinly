import { getProperty } from "@/lib/properties";
import { getBookingAction } from "@/lib/booking";
import { deepCreekPreview } from "./config";

export function getPreviewProperty(slug: string) {
  const property = getProperty(slug);
  if (
    property?.id === "deep-creek-cabin" &&
    getBookingAction(property.bookingConfiguration).kind === "preview"
  )
    return { property, config: deepCreekPreview };
}
