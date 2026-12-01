"use client";

import { useState } from "react";

import {
  LayoutGrid,
  House,
  Building2,
  LandPlot,
  Trees,
  Store,
} from "lucide-react";

import styles from "./PropertyCategories.module.css";

const categories = [
  {
    id: "todos",
    label: "Todos",
    icon: LayoutGrid,
  },
  {
    id: "casas",
    label: "Casas",
    icon: House,
  },
  {
    id: "apartamentos",
    label: "Apartamentos",
    icon: Building2,
  },
  {
    id: "terrenos",
    label: "Terrenos",
    icon: LandPlot,
  },
  {
    id: "chacaras",
    label: "Chácaras",
    icon: Trees,
  },
  {
    id: "comerciais",
    label: "Comerciais",
    icon: Store,
  },
];

export default function PropertyCategories() {
  const [selectedCategory, setSelectedCategory] = useState("todos");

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
              onClick={() => setSelectedCategory(category.id)}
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
