"use client";

import { useState } from "react";

import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

import { useInfiniteCarousel } from "@/hooks/useInfiniteCarousel";

import GalleryTrack from "./GalleryTrack";
import PropertyLightbox from "./PropertyLightbox";

import styles from "./PropertyGallery.module.css";

type PropertyGalleryProps = {
  images: string[];
  title: string;
};

export default function PropertyGallery({
  images,
  title,
}: PropertyGalleryProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalImages = images.length;

  const {
    currentIndex,
    direction,
    nextImage,
    prevImage,
    selectImage,
    finishTransition,
  } = useInfiniteCarousel(totalImages, isFullscreen);

  function openFullscreen() {
    finishTransition();
    setIsFullscreen(true);
  }

  function closeFullscreen() {
    finishTransition();
    setIsFullscreen(false);
  }

  if (totalImages === 0) {
    return null;
  }

  return (
    <>
      <section
        className={styles.gallery}
        aria-label={`Galeria de imagens de ${title}`}
      >
        <div className={styles.mainImage}>
          <GalleryTrack
            images={images}
            title={title}
            currentIndex={currentIndex}
            direction={direction}
            onNext={nextImage}
            onPrevious={prevImage}
            onTransitionEnd={() => {
              if (!isFullscreen) {
                finishTransition();
              }
            }}
            onExpand={openFullscreen}
          />

          {totalImages > 1 && (
            <>
              <button
                type="button"
                className={`${styles.navButton} ${styles.prevButton}`}
                onClick={prevImage}
                aria-label="Imagem anterior"
              >
                <ChevronLeft size={24} />
              </button>

              <button
                type="button"
                className={`${styles.navButton} ${styles.nextButton}`}
                onClick={nextImage}
                aria-label="Próxima imagem"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div className={styles.topActions}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={openFullscreen}
              aria-label="Expandir imagem"
              title="Expandir imagem"
            >
              <Expand size={20} />
            </button>
          </div>

          <span className={styles.counter}>
            {currentIndex + 1} / {totalImages}
          </span>

          <span className={styles.imageLabel}>Imagem ilustrativa</span>
        </div>

        {totalImages > 1 && (
          <div className={styles.thumbnails}>
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                className={`${styles.thumbnail} ${
                  currentIndex === index ? styles.active : ""
                }`}
                onClick={() => selectImage(index)}
                aria-label={`Ver imagem ${index + 1}`}
                aria-pressed={currentIndex === index}
              >
                <span
                  className={styles.thumbnailImage}
                  aria-hidden="true"
                  style={{
                    backgroundImage: `url("${image}")`,
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {isFullscreen && (
        <PropertyLightbox
          images={images}
          title={title}
          currentIndex={currentIndex}
          onNext={nextImage}
          onPrevious={prevImage}
          onSelect={selectImage}
          onClose={closeFullscreen}
        >
          <GalleryTrack
            images={images}
            title={title}
            currentIndex={currentIndex}
            direction={direction}
            expanded
            onNext={nextImage}
            onPrevious={prevImage}
            onTransitionEnd={finishTransition}
          />
        </PropertyLightbox>
      )}
    </>
  );
}
