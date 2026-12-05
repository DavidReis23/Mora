import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowLeft, MapPin, Maximize, BedDouble, Bath } from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import PropertyCard from "@/components/properties/cards/PropertyCard";
import PropertyAdvertiser from "@/components/properties/cards/PropertyAdvertiser";
import PropertyGallery from "@/components/properties/gallery/PropertyGallery";
import { properties } from "@/constants/properties";
import PropertyActionButton from "@/components/properties/actions/PropertyActionButton";

import {
  typeLabels,
  purposeLabels,
  propertyImages,
  formatPrice,
} from "@/lib/properties/presentation";

import styles from "./page.module.css";

type PropertyPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export function generateStaticParams() {
  return properties.map((property) => ({
    id: property.id,
  }));
}

export default function PropertyPage({ params }: PropertyPageProps) {
  return (
    <>
      <Header />

      <Suspense
        fallback={
          <main className={styles.main}>
            <p role="status">Carregando imóvel...</p>
          </main>
        }
      >
        <PropertyDetails params={params} />
      </Suspense>

      <Footer />
    </>
  );
}

async function PropertyDetails({ params }: PropertyPageProps) {
  const { id } = await params;

  const property = properties.find((item) => item.id === id);

  if (!property) {
    notFound();
  }

  const priceSuffix =
    property.priceUnit === "mes"
      ? "/mês"
      : property.priceUnit === "diaria"
        ? "/diária"
        : "";

  const similarProperties = properties
    .filter((item) => item.id !== property.id && item.type === property.type)
    .slice(0, 3);

  const galleryImages =
    property.images && property.images.length > 0
      ? property.images
      : [propertyImages[property.type]];

  return (
    <main className={styles.main}>
      <Link href="/imoveis" className={styles.backLink}>
        <ArrowLeft size={18} />
        Voltar aos imóveis
      </Link>

      <section className={styles.heading}>
        <span className={styles.type}>{typeLabels[property.type]}</span>

        <h1>{property.title}</h1>

        <p>
          <MapPin size={18} />
          {property.neighborhood} · {property.city} - {property.state}
        </p>
      </section>

      <PropertyGallery
        key={property.id}
        images={galleryImages}
        title={property.title}
      />

      <div className={styles.layout}>
        <div className={styles.information}>
          <section className={styles.section}>
            <h2>Características do imóvel</h2>

            <div className={styles.features}>
              <div className={styles.feature}>
                <Maximize size={24} />

                <strong>{property.area} m²</strong>

                <span>Área do imóvel</span>
              </div>

              {property.bedrooms !== undefined && (
                <div className={styles.feature}>
                  <BedDouble size={24} />

                  <strong>{property.bedrooms}</strong>

                  <span>{property.bedrooms === 1 ? "Quarto" : "Quartos"}</span>
                </div>
              )}

              {property.bathrooms !== undefined && (
                <div className={styles.feature}>
                  <Bath size={24} />

                  <strong>{property.bathrooms}</strong>

                  <span>
                    {property.bathrooms === 1 ? "Banheiro" : "Banheiros"}
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Sobre o imóvel</h2>

            <p className={styles.description}>
              {typeLabels[property.type]} localizado em {property.neighborhood},
              na cidade de {property.city} - {property.state}, com área de{" "}
              {property.area} m².
            </p>

            <p className={styles.description}>
              Este anúncio é demonstrativo e foi disponibilizado para testes da
              plataforma Mora.
            </p>
          </section>

          <section className={styles.section}>
            <h2>Localização</h2>

            <div className={styles.location}>
              <MapPin size={24} />

              <div>
                <strong>{property.neighborhood}</strong>

                <p>
                  {property.city} - {property.state}
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className={styles.contactPanel}>
          <span className={styles.purpose}>
            {purposeLabels[property.purpose]}
          </span>

          <div className={styles.price}>
            <strong>{formatPrice(property.price)}</strong>

            <span>{priceSuffix}</span>
          </div>

          <div className={styles.divider} />

          {property.advertiser && (
            <PropertyAdvertiser advertiser={property.advertiser} />
          )}

          <div className={styles.contactActions}>
            <PropertyActionButton
              action="message"
              propertyTitle={property.title}
              className={styles.messageButton}
            />

            <PropertyActionButton
              action="favorite"
              propertyTitle={property.title}
              className={styles.favoriteButton}
            />
          </div>

          <p className={styles.contactHint}>
            Entre na sua conta para salvar imóveis e conversar com os
            anunciantes.
          </p>
        </aside>
      </div>

      {similarProperties.length > 0 && (
        <section className={styles.similarSection}>
          <h2>Imóveis semelhantes</h2>

          <div className={styles.similarGrid}>
            {similarProperties.map((item) => (
              <PropertyCard key={item.id} property={item} showActions />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
