import type { Property } from "@/types/property";

import { propertyImages } from "./presentation";

export function getPropertyById(
  properties: Property[],
  id: string,
): Property | undefined {
  return properties.find((property) => property.id === id);
}

export function getSimilarProperties(
  properties: Property[],
  property: Property,
  limit = 3,
): Property[] {
  return properties
    .filter((item) => item.id !== property.id && item.type === property.type)
    .slice(0, limit);
}

export function getPropertyImages(property: Property): string[] {
  if (property.images && property.images.length > 0) {
    return property.images;
  }

  return [propertyImages[property.type]];
}
