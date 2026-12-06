"use client";

import {
  LayoutGrid,
  House,
  Building2,
  LandPlot,
  Trees,
  Store,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";

import type { PropertyFilterValues } from "@/types/propertyFilter";

import styles from "./PropertyCategories.module.css";

import type { PropertyType } from "@/types/property";

import {
  categoryLabels,
  propertyTypeValues,
} from "@/constants/propertyOptions";

type PropertyCategoriesProps = {
  selectedCategory: PropertyFilterValues["type"];
  onChange: (category: PropertyFilterValues["type"]) => void;
};

type Category = {
  id: PropertyFilterValues["type"];
  label: string;
  icon: LucideIcon;
};

const categoryIcons: Record<PropertyType, LucideIcon> = {
  casa: House,
  apartamento: Building2,
  terreno: LandPlot,
  chacara: Trees,
  comercial: Store,
  espaco_eventos: CalendarDays,
};

const categories: Category[] = [
  {
    id: "",
    label: "Todos",
    icon: LayoutGrid,
  },

  ...propertyTypeValues.map((id) => ({
    id,
    label: categoryLabels[id],
    icon: categoryIcons[id],
  })),
];

export default function PropertyCategories({
  selectedCategory,
  onChange,
}: PropertyCategoriesProps) {
  return (
    <section className={styles.categories}>
      <h2>Categorias de imóveis</h2>

      <div className={styles.categoryList}>
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <button
              key={category.id}
              type="button"
              className={`${styles.categoryButton} ${
                selectedCategory === category.id ? styles.active : ""
              }`}
              onClick={() => onChange(category.id)}
              aria-pressed={selectedCategory === category.id}
            >
              <Icon size={20} />

              <span>{category.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
