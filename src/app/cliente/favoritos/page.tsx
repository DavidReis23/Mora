"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import PropertyCard from "@/components/properties/cards/PropertyCard";

import { useFavorites } from "@/hooks/useFavorites";

import { properties } from "@/mocks/properties";

import styles from "./page.module.css";

const catalog = new Map(properties.map((property) => [property.id, property]));

export default function FavoritesPage() {
  const { status, ids, pending, reload, toggleFavorite } = useFavorites();

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <h1>Meus favoritos</h1>

          <Link href="/imoveis">Explorar imóveis</Link>
        </div>

        {status === "loading" && <p role="status">Carregando favoritos...</p>}

        {status === "guest" && (
          <Link href="/login">Entre novamente para ver seus favoritos</Link>
        )}

        {status === "error" && (
          <div className={styles.notice}>
            <p role="alert">Não foi possível carregar seus favoritos.</p>

            <button type="button" onClick={reload}>
              Tentar novamente
            </button>
          </div>
        )}

        {status === "ready" && !ids.length && (
          <div className={styles.notice} role="status">
            <Heart size={32} aria-hidden="true" />

            <h2>Você ainda não salvou imóveis</h2>

            <p>Toque no coração de um anúncio para encontrá-lo aqui.</p>
          </div>
        )}

        {status === "ready" && ids.length > 0 && (
          <>
            <p className={styles.count} role="status">
              {ids.length === 1
                ? "1 imóvel salvo"
                : `${ids.length} imóveis salvos`}
            </p>

            <div className={styles.grid}>
              {ids.map((id) => {
                const property = catalog.get(id);

                return property ? (
                  <PropertyCard
                    key={id}
                    property={property}
                    showFavorite
                    origin="favoritos"
                  />
                ) : (
                  <div key={id} className={styles.notice}>
                    <p>Este anúncio não está mais disponível.</p>

                    <button
                      type="button"
                      disabled={pending.includes(id)}
                      onClick={() => toggleFavorite(id)}
                    >
                      Remover dos favoritos
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
