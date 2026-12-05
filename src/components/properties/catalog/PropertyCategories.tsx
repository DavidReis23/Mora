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

type PropertyCategoriesProps = {
  selectedCategory: PropertyFilterValues["type"];
  onChange: (category: PropertyFilterValues["type"]) => void;
};

type Category = {
  id: PropertyFilterValues["type"];
  label: string;
  icon: LucideIcon;
};

const categories: Category[] = [
  {
    id: "",
    label: "Todos",
    icon: LayoutGrid,
  },
  {
    id: "casa",
    label: "Casas",
    icon: House,
  },
  {
    id: "apartamento",
    label: "Apartamentos",
    icon: Building2,
  },
  {
    id: "terreno",
    label: "Terrenos",
    icon: LandPlot,
  },
  {
    id: "chacara",
    label: "Chácaras",
    icon: Trees,
  },
  {
    id: "comercial",
    label: "Comerciais",
    icon: Store,
  },
  {
    id: "espaco_eventos",
    label: "Eventos",
    icon: CalendarDays,
  },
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
