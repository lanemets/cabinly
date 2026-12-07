import { getProperty } from "@/lib/properties";
import { getBookingAction } from "@/lib/booking";
import { bumblyBooking } from "./config";

export function getPreviewProperty(slug: string) {
  const property = getProperty(slug);
  if (
    property?.id === "bumbly" &&
    getBookingAction(property.bookingConfiguration).kind === "request"
  )
    return { property, config: bumblyBooking };
}
