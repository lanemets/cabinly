"use client";
import { useEffect } from "react";
import { track } from "@/lib/analytics";
export function PropertyView({ propertyId }: { propertyId: string }) {
  useEffect(() => track({ event: "property_view", propertyId }), [propertyId]);
  return null;
}
