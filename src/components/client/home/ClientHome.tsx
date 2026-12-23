"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { ArrowRight, Search, SearchX, X } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/profile";

import { properties } from "@/mocks/properties";

import { usePropertyFilters } from "@/hooks/usePropertyFilters";

import PropertyCategories from "@/components/properties/catalog/PropertyCategories";
import PropertyCard from "@/components/properties/cards/PropertyCard";

import styles from "./ClientHome.module.css";

export default function ClientHome() {
  const [firstName, setFirstName] = useState("");

  const { filters, filteredProperties, handleChange, handleClear } =
    usePropertyFilters(properties);

  useEffect(() => {
    let active = true;

    const supabase = createClient();

    async function loadUser() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (!active || error || !user) return;

        const profile = getUserProfile(user);

        setFirstName(profile.name.split(/\s+/)[0] ?? "");
      } catch {
        console.error("Não foi possível carregar o nome do cliente.");
      }
    }

    void loadUser();

    return () => {
      active = false;
    };
  }, []);

  const hasFilters = Boolean(filters.search.trim() || filters.type);

  const visibleProperties = hasFilters
    ? filteredProperties
    : properties.slice(0, 3);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <section className={styles.welcome}>
          <div className={styles.welcomeContent}>
            <span className={styles.eyebrow}>ÁREA DO CLIENTE</span>

            <h1>{firstName ? `Olá, ${firstName}!` : "Bem-vindo ao Mora!"}</h1>

            <p>
              Encontre o imóvel ideal para o seu próximo momento. Explore as
              oportunidades em Tauá e região.
            </p>

            <div className={styles.searchArea}>
              <label
                htmlFor="client-property-search"
                className={styles.searchLabel}
              >
                O que você está procurando?
              </label>

              <div className={styles.searchField}>
                <Search size={21} aria-hidden="true" />

                <input
                  id="client-property-search"
                  type="search"
                  placeholder="Busque por imóvel, cidade ou bairro"
                  value={filters.search}
                  onChange={(event) =>
                    handleChange({
                      search: event.target.value,
                    })
                  }
                  autoComplete="off"
                />

                {filters.search && (
                  <button
                    type="button"
                    className={styles.clearSearch}
                    onClick={() => handleChange({ search: "" })}
                    aria-label="Limpar pesquisa"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <PropertyCategories
          selectedCategory={filters.type}
          onChange={(type) => handleChange({ type })}
        />

        <section
          className={styles.propertiesSection}
          aria-labelledby="client-properties-title"
        >
          <div className={styles.sectionHeading}>
            <div>
              <h2 id="client-properties-title">
                {hasFilters ? "Resultados da pesquisa" : "Imóveis em destaque"}
              </h2>

              <p aria-live="polite">
                {hasFilters
                  ? `${visibleProperties.length} ${
                      visibleProperties.length === 1
                        ? "imóvel encontrado"
                        : "imóveis encontrados"
                    }`
                  : "Conheça algumas oportunidades disponíveis no Mora."}
              </p>
            </div>

            <Link href="/imoveis" className={styles.viewAll}>
              Ver todos os imóveis
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          {visibleProperties.length > 0 ? (
            <div className={styles.propertyGrid}>
              {visibleProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  showFavorite
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <SearchX size={44} strokeWidth={1.5} />

              <h3>Nenhum imóvel encontrado</h3>

              <p>
                Tente pesquisar outro termo ou selecionar uma categoria
                diferente.
              </p>

              <button type="button" onClick={handleClear}>
                Limpar filtros
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
