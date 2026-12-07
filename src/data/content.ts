import type { Property, Destination } from "@/types";
export const destinations: Destination[] = [
  {
    id: "deep-creek",
    slug: "deep-creek-lake",
    name: "Deep Creek Lake",
    region: "Maryland",
    description:
      "Slow mornings in the mountains. Afternoons by the water. Discover a four-season escape in western Maryland, with lake days, woodland walks, and room to reconnect.",
    image: {
      src: "/images/deep-creek-lake.jpg",
      alt: "Autumn shoreline at Deep Creek Lake State Park in Maryland; destination photograph, not a property view",
    },
    seo: {
      title: "Deep Creek Lake cabin rentals in Maryland",
      description:
        "Plan a Deep Creek Lake weekend getaway with Cabinly. Explore Bumbly and discover the area.",
    },
  },
];
export const contactEmail = "lanemets.vv@gmail.com";

export const properties: Property[] = [
  {
    id: "bumbly",
    slug: "bumbly",
    name: "Bumbly",
    shortDescription: "A vacation rental in Accident, Maryland.",
    description:
      "Bumbly is Cabinly’s vacation rental in Accident, Maryland. Contact Cabinly to confirm whether it suits your stay while property details and actual photographs are being prepared.",
    destinationId: "deep-creek",
    location: "Accident, Maryland",
    address: "2008 Bumble Bee Rd, Accident, Maryland",
    images: [
      {
        src: "/images/cabin.jpg",
        alt: "Illustrative cabin among trees; does not depict Bumbly",
      },
      {
        src: "/images/interior.jpg",
        alt: "Illustrative living room; does not depict Bumbly",
      },
      {
        src: "/images/bedroom.jpg",
        alt: "Illustrative bedroom; does not depict Bumbly",
      },
    ],
    amenities: [],
    sleepingArrangements: [],
    houseRules: [],
    nearbyAttractions: [],
    featured: true,
    contentStatus: "preview",
    experiences: [],
    seo: {
      title: "Bumbly vacation rental in Accident, Maryland",
      description:
        "Explore Bumbly, see estimated USD pricing, and email Cabinly to request your preferred dates.",
    },
    bookingConfiguration: { provider: "cabinly-request" },
  },
];

export const faqs = [
  {
    q: "How do I request a stay at Bumbly?",
    a: "Select dates on the property calendar and review your itemized estimate. When online requests are open, enter your email and invitation code and select Request these dates.",
  },
  {
    q: "Are my dates available or held?",
    a: "The calendar shows date eligibility. The owner checks actual availability and arranges any temporary hold after reviewing your request.",
  },
  {
    q: "When do I pay, and when is my booking confirmed?",
    a: "Payments are currently closed. Once they open, the owner can email a Square invoice for the stay after agreeing dates and a total with you. The owner sends a separate booking confirmation after verifying successful payment. A payment receipt records only payment.",
  },
  {
    q: "What is the cancellation policy?",
    a: "The proposed policy is non-refundable for guest cancellations, subject to applicable law and any written exceptions. See the booking terms for owner cancellations, unavailable accommodation, and payment errors.",
  },
];
