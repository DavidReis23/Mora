"use client";

import { useState } from "react";

import type { Property } from "@/types/property";
import type { PropertyFilterValues } from "@/types/propertyFilter";

import { initialPropertyFilters } from "@/constants/propertyFilters";

import {
  filterProperties,
  hasInvalidPriceRange,
  getPropertyCities,
  getPropertyNeighborhoods,
} from "@/lib/properties/filterProperties";

export function usePropertyFilters(properties: Property[]) {
  const [filters, setFilters] = useState<PropertyFilterValues>(
    initialPropertyFilters,
  );

  const cities = getPropertyCities(properties);

  const neighborhoods = getPropertyNeighborhoods(properties, filters);

  const invalidPriceRange = hasInvalidPriceRange(filters);

  const filteredProperties = filterProperties(properties, filters);

  function handleChange(values: Partial<PropertyFilterValues>) {
    setFilters((previous) => ({
      ...previous,
      ...values,
    }));
  }

  function handleClear() {
    setFilters(initialPropertyFilters);
  }

  return {
    filters,
    cities,
    neighborhoods,
    invalidPriceRange,
    filteredProperties,
    handleChange,
    handleClear,
  };
}
