export type SEO = { title: string; description: string };
export type Amenity =
  "Wi-Fi" | "Fireplace" | "Hot tub" | "Kitchen" | "Outdoor seating";
export type PropertyImage = { src: string; alt: string };
export type SleepingArrangement = { room: string; beds: string };
export type BookingConfiguration =
  | { provider: "demo" }
  | { provider: "cabinly-request" }
  | { provider: "hospitable" | "ownerrez"; mode: "hosted"; url: string }
  | {
      provider: "ownerrez";
      mode: "embed";
      widgetId: string;
      propertyId: string;
      hostedUrl: string;
    };
export type Destination = {
  id: string;
  slug: string;
  name: string;
  region: string;
  description: string;
  image: PropertyImage;
  seo: SEO;
};
export type Property = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  destinationId: string;
  location: string;
  address?: string;
  images: PropertyImage[];
  amenities: Amenity[];
  maxGuests?: number;
  bedrooms?: number;
  bathrooms?: number;
  beds?: number;
  sleepingArrangements: SleepingArrangement[];
  houseRules: string[];
  checkInTime?: string;
  checkOutTime?: string;
  nearbyAttractions: string[];
  featured: boolean;
  contentStatus: "preview" | "demonstration" | "verified";
  experiences: ExperienceAssociation[];
  seo: SEO;
  bookingConfiguration: BookingConfiguration;
};

export type Experience = {
  id: string;
  slug: string;
  name: string;
  mood: string;
  headline: string;
  description: string;
  story: string[];
  planningNote: string;
  image: PropertyImage;
  seo: SEO;
};
export type ExperienceAssociation = {
  experienceId: string;
  status: "pending" | "verified";
  evidence?: string;
};
