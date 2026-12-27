"use client";

import { usePropertyHistory } from "@/hooks/usePropertyHistory";

type PropertyViewTrackerProps = {
  propertyId: string;
};

export default function PropertyViewTracker({
  propertyId,
}: PropertyViewTrackerProps) {
  usePropertyHistory(propertyId);

  return null;
}
