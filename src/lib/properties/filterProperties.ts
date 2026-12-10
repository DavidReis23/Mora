import type { Property } from "@/types/property";
import type { PropertyFilterValues } from "@/types/propertyFilter";

import { nearbyCities } from "@/constants/nearbyCities";

function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getNearbyCities(filters: PropertyFilterValues): string[] {
  return filters.includeNearby && filters.city
    ? (nearbyCities[filters.city] ?? [])
    : [];
}

export function getPropertyCities(properties: Property[]): string[] {
  return [...new Set(properties.map((property) => property.city))].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
}

export function getPropertyNeighborhoods(
  properties: Property[],
  filters: PropertyFilterValues,
): string[] {
  const nearby = getNearbyCities(filters);

  return [
    ...new Set(
      properties
        .filter(
          (property) =>
            !filters.city ||
            property.city === filters.city ||
            nearby.includes(property.city),
        )
        .map((property) => property.neighborhood),
    ),
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function hasInvalidPriceRange(filters: PropertyFilterValues) {
  return (
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice)
  );
}

export function filterProperties(
  properties: Property[],
  filters: PropertyFilterValues,
): Property[] {
  if (hasInvalidPriceRange(filters)) {
    return [];
  }

  const search = normalizeText(filters.search);

  const nearby = getNearbyCities(filters);

  return properties.filter((property) => {
    const searchableText = normalizeText(
      [property.title, property.city, property.neighborhood].join(" "),
    );

    if (search && !searchableText.includes(search)) {
      return false;
    }

    if (
      filters.city &&
      property.city !== filters.city &&
      !nearby.includes(property.city)
    ) {
      return false;
    }

    if (
      filters.neighborhood &&
      property.neighborhood !== filters.neighborhood
    ) {
      return false;
    }

    if (filters.type && property.type !== filters.type) {
      return false;
    }

    if (filters.purpose && property.purpose !== filters.purpose) {
      return false;
    }

    if (filters.minPrice !== "" && property.price < Number(filters.minPrice)) {
      return false;
    }

    if (filters.maxPrice !== "" && property.price > Number(filters.maxPrice)) {
      return false;
    }

    return true;
  });
}
