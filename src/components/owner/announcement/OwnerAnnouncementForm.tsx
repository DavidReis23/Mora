"use client";

import { useState } from "react";
import styles from "./OwnerAnnouncementForm.module.css";

type PropertyCategory =
  | "house"
  | "apartment"
  | "land"
  | "farm"
  | "commercial"
  | "eventSpace";

type ListingPurpose = "sale" | "rent" | "seasonal";

const categories: { value: PropertyCategory; label: string; description: string }[] = [
  { value: "house", label: "Casa", description: "Casa residencial ou condomínio" },
  { value: "apartment", label: "Apartamento", description: "Apartamento ou cobertura" },
  { value: "land", label: "Terreno", description: "Lote ou terreno" },
  { value: "farm", label: "Chácara", description: "Chácara, sítio ou fazenda" },
  { value: "commercial", label: "Comercial", description: "Loja, sala ou espaço comercial" },
  { value: "eventSpace", label: "Espaço para eventos", description: "Salão, sítio ou espaço para eventos" },
];

const purposes: { value: ListingPurpose; label: string; description: string }[] = [
  { value: "sale", label: "Venda", description: "Anuncie o imóvel para venda" },
  { value: "rent", label: "Aluguel", description: "Aluguel mensal ou anual" },
  { value: "seasonal", label: "Temporada", description: "Aluguel por diária ou período" },
];

export default function OwnerAnnouncementForm() {
  const [category, setCategory] = useState<PropertyCategory | "">("");
  const [purpose, setPurpose] = useState<ListingPurpose | "">("");

  return (
    <div className={styles.form}>
      {/* ETAPA 1: CATEGORIA */}
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Que tipo de imóvel você vai anunciar?</legend>
        <p className={styles.helpText}>
          Escolha a categoria que melhor descreve o imóvel.
        </p>

        <div className={styles.optionsGrid}>
          {categories.map((item) => (
            <label className={styles.option} key={item.value}>
              <input
                type="radio"
                name="category"
                value={item.value}
                checked={category === item.value}
                onChange={() => setCategory(item.value)}
              />
              <span className={styles.optionContent}>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* ETAPA 2: FINALIDADE */}
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Qual é a finalidade do anúncio?</legend>
        <p className={styles.helpText}>
          Você poderá informar os valores e a disponibilidade na próxima etapa.
        </p>

        <div className={styles.purposesGrid}>
          {purposes.map((item) => (
            <label className={styles.option} key={item.value}>
              <input
                type="radio"
                name="purpose"
                value={item.value}
                checked={purpose === item.value}
                onChange={() => setPurpose(item.value)}
              />
              <span className={styles.optionContent}>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* PRÓXIMA ETAPA */}
      <p className={styles.selectionSummary} aria-live="polite">
        {category && purpose
          ? "Categoria e finalidade selecionadas. Vamos acrescentar os detalhes do imóvel na próxima etapa."
          : "Selecione uma categoria e uma finalidade para continuar o cadastro."}
      </p>
    </div>
  );
}