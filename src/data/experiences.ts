import type { Experience } from "@/types";
export const experiences: Experience[] = [
  {
    id: "reset",
    slug: "reset-and-recharge",
    name: "Reset & Recharge",
    mood: "A little more space for yourself",
    headline: "Return to your own rhythm.",
    description:
      "A slower morning. A quieter mind. Time away with room to simply be.",
    story: [
      "Restoration doesn’t always need an itinerary. Sometimes it begins with an unhurried breakfast, a book left open, and permission to do a little less.",
      "This is our perspective on a restorative escape. Specific wellness facilities, treatments, and accessibility features must be confirmed for each home before you reserve.",
    ],
    planningNote:
      "Consider natural light, sleeping arrangements, accessibility, and the pace you want. Never assume a spa, sauna, hot tub, or treatment is included.",
    image: {
      src: "/images/bedroom.jpg",
      alt: "Illustrative restful bedroom; not a verified wellness offering",
    },
    seo: {
      title: "Reset & Recharge · Restorative escapes",
      description:
        "Explore Cabinly’s perspective on restorative time away. Discover a slower pace and learn what to verify when planning a restful stay.",
    },
  },
  {
    id: "disconnect",
    slug: "disconnect-and-unwind",
    name: "Disconnect & Unwind",
    mood: "Less noise. More nature.",
    headline: "Let the outside in.",
    description:
      "Trade the usual pace for woodland light, fresh air, and a different sense of time.",
    story: [
      "There is a particular kind of quiet that comes from changing your surroundings. A walk without a destination. An afternoon that asks nothing of you.",
      "Our nature-led inspiration is a starting point for discovery, not a promise of seclusion. Privacy, neighboring homes, outdoor access, and connectivity vary by property.",
    ],
    planningNote:
      "Ask about neighboring properties, road access, mobile reception, Wi-Fi, and outdoor boundaries before choosing a remote-feeling stay.",
    image: {
      src: "/images/forest-light.jpg",
      alt: "Illustrative sunlight in a forest; not a view or private trail at a Cabinly property",
    },
    seo: {
      title: "Disconnect & Unwind · Nature-led escapes",
      description:
        "Discover a nature-led way to get away with Cabinly. Explore ideas for quieter days and practical questions to ask about privacy and outdoor access.",
    },
  },
  {
    id: "gather",
    slug: "gather-and-celebrate",
    name: "Gather & Celebrate",
    mood: "Good company. Time together.",
    headline: "The best part is who you bring.",
    description:
      "Long conversations, shared meals, and the simple pleasure of being together.",
    story: [
      "Some of the most memorable evenings begin around a table. A familiar recipe, a story told again, and nowhere to rush to afterward.",
      "Gathering means time with your permitted overnight group. It does not imply events, parties, catering, a chef, or permission for extra visitors. Every home has its own occupancy and house rules.",
    ],
    planningNote:
      "Confirm the permitted group size, kitchen equipment, dining seats, visitor rules, quiet hours, and event restrictions. Celebrations must comply with the rental terms.",
    image: {
      src: "/images/dining-study.jpg",
      alt: "Illustrative dining atmosphere; not a property dining room or included dining service",
    },
    seo: {
      title: "Gather & Celebrate · Time together",
      description:
        "Find inspiration for shared meals and meaningful time away. Learn what to confirm about group size, dining spaces, and house rules before booking.",
    },
  },
  {
    id: "explore",
    slug: "explore-and-discover",
    name: "Explore & Discover",
    mood: "Follow your curiosity",
    headline: "Take the unfamiliar turn.",
    description:
      "New paths, local perspectives, and the feeling of discovering somewhere for yourself.",
    story: [
      "A good escape leaves space for the unexpected. A different route. A local recommendation. A place that makes you want to look a little closer.",
      "We begin in the Deep Creek Lake area of Maryland. Destination inspiration is separate from property access: confirm travel distances, seasonal opening times, weather, and any activity reservations with the relevant operator.",
    ],
    planningNote:
      "Use official destination resources for current access and seasonal conditions. Tours, equipment, transport, and activity fees are not included unless explicitly confirmed.",
    image: {
      src: "/images/hero.jpg",
      alt: "Illustrative woodland cabin landscape; not a verified activity location or accommodation",
    },
    seo: {
      title: "Explore & Discover · Destination inspiration",
      description:
        "Make room for discovery with Cabinly. Explore destination-led getaway inspiration, beginning with Deep Creek Lake, and plan activities thoughtfully.",
    },
  },
];
