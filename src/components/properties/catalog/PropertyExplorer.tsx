"use client";

import { useState } from "react";

import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  SearchX,
} from "lucide-react";

import type { PropertyFilterValues } from "@/types/propertyFilter";

import { properties } from "@/constants/properties";
import { nearbyCities } from "@/constants/nearbyCities";

import {
  filterProperties,
  hasInvalidPriceRange,
} from "@/lib/properties/filterProperties";

import PropertyCategories from "./PropertyCategories";
import PropertyFilters from "../filters/PropertyFilters";
import PropertyCard from "../cards/PropertyCard";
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

const cities = [...new Set(properties.map((property) => property.city))].sort(
  (a, b) => a.localeCompare(b, "pt-BR"),
);

export default function PropertyExplorer() {
  const [filters, setFilters] = useState<PropertyFilterValues>(initialFilters);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const nearby =
    filters.includeNearby && filters.city
      ? (nearbyCities[filters.city] ?? [])
      : [];

  const neighborhoods = [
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

  const invalidPriceRange = hasInvalidPriceRange(filters);

  const filteredProperties = filterProperties(properties, filters);

  return (
    <div className={styles.explorer}>
      <PropertyCategories
        selectedCategory={filters.type}
        onChange={(type) => handleChange({ type })}
      />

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

            <p aria-live="polite">
              {filteredProperties.length}{" "}
              {filteredProperties.length === 1
                ? "imóvel encontrado"
                : "imóveis encontrados"}
            </p>
          </div>

          {filteredProperties.length > 0 ? (
            <div className={styles.propertyGrid}>
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  showActions
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <SearchX size={40} strokeWidth={1.5} />

              <h3>Nenhum imóvel encontrado</h3>

              <p>
                {invalidPriceRange
                  ? "Corrija os valores de preço para continuar."
                  : "Tente alterar os filtros ou ampliar sua pesquisa."}
              </p>

              <button type="button" onClick={handleClear}>
                Limpar filtros
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
