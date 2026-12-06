import type { Property, Destination, Amenity } from "@/types";
export const amenities: Amenity[] = [
  "Wi-Fi",
  "Fireplace",
  "Hot tub",
  "Kitchen",
  "Outdoor seating",
];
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
        "Plan a Deep Creek Lake weekend getaway with Cabinly. Explore Maryland mountain cabin previews and discover the area.",
    },
  },
];
const base = {
  destinationId: "deep-creek",
  experiences: [],
  location: "Deep Creek Lake area, Maryland",
  description:
    "A place to put the everyday on pause. This cabin concept brings together warm interiors, gathering spaces, and a slower pace in the mountains. This is a content preview: photography is illustrative, and all specifications, amenities, sleeping arrangements, and policies require operator verification before booking opens.",
  images: [
    {
      src: "/images/cabin.jpg",
      alt: "Illustrative cabin among trees; not the actual rental",
    },
    {
      src: "/images/interior.jpg",
      alt: "Illustrative warm cabin living room; not the actual rental",
    },
    {
      src: "/images/bedroom.jpg",
      alt: "Illustrative peaceful bedroom; not the actual rental",
    },
  ],
  amenities: ["Wi-Fi", "Fireplace", "Kitchen", "Outdoor seating"] as Amenity[],
  maxGuests: 6,
  bedrooms: 3,
  bathrooms: 2,
  beds: 3,
  sleepingArrangements: [
    { room: "Bedroom 1 · sample", beds: "King bed" },
    { room: "Bedroom 2 · sample", beds: "Queen bed" },
    { room: "Bedroom 3 · sample", beds: "Queen bed" },
  ],
  houseRules: [
    "Final occupancy, pet, smoking, and event policies will be published before booking opens.",
  ],
  checkInTime: "To be confirmed",
  checkOutTime: "To be confirmed",
  nearbyAttractions: [
    "Deep Creek Lake",
    "Swallow Falls State Park",
    "Wisp Resort",
  ],
  featured: true,
  bookingConfiguration: { provider: "demo" } as const,
};
export const properties: Property[] = [
  {
    ...base,
    id: "deep-creek-cabin",
    bookingConfiguration: { provider: "cabinly-preview" },
    slug: "deep-creek-cabin",
    name: "The Deep Creek Cabin",
    shortDescription: "A mountain state of mind. A little closer to nature.",
    contentStatus: "preview",
    seo: {
      title: "The Deep Creek Cabin · Property preview",
      description:
        "Explore a preview of Cabinly’s first Deep Creek Lake cabin. Details are pending verification; reservations are not yet open.",
    },
  },
  {
    ...base,
    id: "woodland-demo",
    slug: "woodland-retreat-demo",
    name: "The Woodland Retreat",
    images: [
      {
        src: "/images/woodland.jpg",
        alt: "Illustrative woodland cabin; demonstration property, not an actual rental",
      },
      ...base.images.slice(1),
    ],
    sleepingArrangements: base.sleepingArrangements.slice(0, 2),
    shortDescription: "An example of what comes next. Made for slower days.",
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    amenities: ["Kitchen", "Hot tub"],
    featured: false,
    contentStatus: "demonstration",
    seo: {
      title: "The Woodland Retreat · Demonstration property",
      description:
        "Demonstration listing for testing Cabinly’s multi-property experience. Not available to rent.",
    },
  },
];
export const faqs = [
  {
    q: "How do I book a stay?",
    a: "Explore a property, then use its booking section. Reservations are not open in this preview. The Deep Creek Cabin offers an itemized checkout preview. Payment and reservation services are disconnected.",
  },
  {
    q: "Are the dates in search confirmed as available?",
    a: "No. Search finds properties by destination, party size, and amenities. Dates are a trip preference. Preview quotes do not verify availability or hold dates.",
  },
  {
    q: "What are the check-in and cancellation policies?",
    a: "The checkout preview shows the planned cancellation policy. Final arrival times and house rules are pending.",
  },
  {
    q: "Can I contact the host before booking?",
    a: "Yes. Visit our contact page for the operator’s verified contact channel once it has been published.",
  },
];
