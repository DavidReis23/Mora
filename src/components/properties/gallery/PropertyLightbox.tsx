"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

import { ChevronLeft, ChevronRight, X } from "lucide-react";

import styles from "./PropertyLightbox.module.css";

type PropertyLightboxProps = {
  images: string[];
  title: string;
  currentIndex: number;
  onNext: () => void;
  onPrevious: () => void;
  onSelect: (index: number) => void;
  onClose: () => void;
  children: ReactNode;
};

export default function PropertyLightbox({
  images,
  title,
  currentIndex,
  onNext,
  onPrevious,
  onSelect,
  onClose,
  children,
}: PropertyLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const totalImages = images.length;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function closeLightbox() {
    dialogRef.current?.close();
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onNext();
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onPrevious();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.lightbox}
      aria-labelledby="lightbox-title"
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        closeLightbox();
      }}
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <h2 id="lightbox-title">{title}</h2>

            <span>Imagem ilustrativa</span>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={closeLightbox}
            aria-label="Fechar galeria"
            title="Fechar galeria"
          >
            <X size={26} />
          </button>
        </header>

        <div className={styles.imageArea}>
          {children}

          {totalImages > 1 && (
            <>
              <button
                type="button"
                className={`${styles.navButton} ${styles.prevButton}`}
                onClick={onPrevious}
                aria-label="Imagem anterior"
              >
                <ChevronLeft size={28} />
              </button>

              <button
                type="button"
                className={`${styles.navButton} ${styles.nextButton}`}
                onClick={onNext}
                aria-label="Próxima imagem"
              >
                <ChevronRight size={28} />
              </button>
            </>
          )}
        </div>

        <footer className={styles.footer}>
          <span className={styles.counter} aria-live="polite">
            {currentIndex + 1} / {totalImages}
          </span>

          {totalImages > 1 && (
            <div className={styles.thumbnails}>
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={`${styles.thumbnail} ${
                    currentIndex === index ? styles.active : ""
                  }`}
                  onClick={() => onSelect(index)}
                  aria-label={`Visualizar foto ${index + 1}`}
                  aria-pressed={currentIndex === index}
                  style={{
                    backgroundImage: `url("${image}")`,
                  }}
                />
              ))}
            </div>
          )}
        </footer>
      </div>
    </dialog>
  );
}
