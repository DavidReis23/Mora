import { Suspense } from "react";

import { notFound } from "next/navigation";

import PropertyHeader from "@/components/layout/PropertyHeader";
import Footer from "@/components/layout/Footer";

import PropertyGallery from "@/components/properties/gallery/PropertyGallery";

import PropertyHeading from "@/components/properties/details/PropertyHeading";
import PropertyContactPanel from "@/components/properties/details/PropertyContactPanel";
import PropertyFeatures from "@/components/properties/details/PropertyFeatures";
import PropertyDescription from "@/components/properties/details/PropertyDescription";
import PropertyLocation from "@/components/properties/details/PropertyLocation";
import SimilarProperties from "@/components/properties/details/SimilarProperties";
import PropertyViewTracker from "@/components/properties/details/PropertyViewTracker";
import PropertyBackLink from "@/components/properties/details/PropertyBackLink";

import { properties } from "@/mocks/properties";

import {
  getPropertyById,
  getSimilarProperties,
  getPropertyImages,
} from "@/lib/properties/propertyQueries";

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
      <PropertyHeader />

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

  const property = getPropertyById(properties, id);

  if (!property) {
    notFound();
  }

  const similarProperties = getSimilarProperties(properties, property);

  const galleryImages = getPropertyImages(property);

  return (
    <main className={styles.main}>
      <PropertyBackLink className={styles.backLink} />

      <PropertyViewTracker
        key={`tracker-${property.id}`}
        propertyId={property.id}
      />

      <PropertyHeading property={property} />

      <PropertyGallery
        key={`gallery-${property.id}`}
        images={galleryImages}
        title={property.title}
      />

      <div className={styles.layout}>
        <div className={styles.information}>
          <PropertyFeatures property={property} />

          <PropertyDescription property={property} />

          <PropertyLocation property={property} />
        </div>

        <PropertyContactPanel property={property} />
      </div>

      <SimilarProperties properties={similarProperties} />
    </main>
  );
}
