"use client";

import { useState } from "react";

import { SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";

import type { PropertyFilterValues } from "@/types/propertyFilter";
import { properties } from "@/constants/properties";

import PropertyCategories from "./PropertyCategories";
import PropertyFilters from "./PropertyFilters";
import PropertyCard from "./PropertyCard";

import styles from "./PropertyExplorer.module.css";

const initialFilters: PropertyFilterValues = {
  search: "",
  city: "",
  neighborhood: "",
  type: "",
  purpose: "",
  minPrice: "",
  maxPrice: "",
  includeNearby: false,
};

const cities = [...new Set(properties.map((property) => property.city))];

export default function PropertyExplorer() {
  const [filters, setFilters] = useState<PropertyFilterValues>(initialFilters);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const neighborhoods = [
    ...new Set(
      properties
        .filter((property) => !filters.city || property.city === filters.city)
        .map((property) => property.neighborhood),
    ),
  ];

  function handleChange(values: Partial<PropertyFilterValues>) {
    setFilters((previous) => ({
      ...previous,
      ...values,
    }));
  }

  function handleClear() {
    setFilters(initialFilters);
  }

  function handleToggleFilters() {
    setFiltersOpen((previous) => !previous);
  }

  const invalidPriceRange =
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice);

  return (
    <div className={styles.explorer}>
      <PropertyCategories />

      <div className={styles.layout}>
        <div className={styles.filtersContainer}>
          <button
            type="button"
            className={styles.toggleFilters}
            onClick={handleToggleFilters}
            aria-expanded={filtersOpen}
            aria-controls="property-filters-panel"
          >
            <SlidersHorizontal size={20} />

            <span>{filtersOpen ? "Ocultar filtros" : "Mostrar filtros"}</span>

            {filtersOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          <div
            id="property-filters-panel"
            className={`${styles.filterPanel} ${
              filtersOpen ? styles.filterPanelOpen : ""
            }`}
          >
            <PropertyFilters
              filters={filters}
              cities={cities}
              neighborhoods={neighborhoods}
              onChange={handleChange}
              onClear={handleClear}
              invalidPriceRange={invalidPriceRange}
            />
          </div>
        </div>

        <section className={styles.results}>
          <div className={styles.resultsHeading}>
            <h2>Imóveis disponíveis</h2>

            <p>{properties.length} imóveis encontrados</p>
          </div>

          <div className={styles.propertyGrid}>
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
