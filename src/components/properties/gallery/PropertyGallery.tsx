"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";

import Image from "next/image";

import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

import PropertyLightbox from "./PropertyLightbox";

import styles from "./PropertyGallery.module.css";

const AUTOPLAY_DELAY = 3000;
const TRANSITION_TIMEOUT = 550;

type Direction = -1 | 0 | 1;

type SlideState = {
  index: number;
  direction: Direction;
};

type PropertyGalleryProps = {
  images: string[];
  title: string;
};

type GalleryTrackProps = {
  images: string[];
  title: string;
  currentIndex: number;
  direction: Direction;
  expanded?: boolean;
  onNext: () => void;
  onPrevious: () => void;
  onTransitionEnd: () => void;
  onExpand?: () => void;
};

function wrapIndex(index: number, total: number) {
  if (total === 0) return 0;

  return ((index % total) + total) % total;
}

function GalleryTrack({
  images,
  title,
  currentIndex,
  direction,
  expanded = false,
  onNext,
  onPrevious,
  onTransitionEnd,
  onExpand,
}: GalleryTrackProps) {
  const totalImages = images.length;

  const touchStart = useRef<{
    x: number;
    y: number;
  } | null>(null);

  const lastSwipe = useRef(0);

  const offsets = totalImages > 1 ? [-1, 0, 1] : [0];

  const position = totalImages > 1 ? -(1 + direction) * 100 : 0;

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) {
      touchStart.current = null;
      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (!touchStart.current) return;

    const start = touchStart.current;
    touchStart.current = null;

    const touch = event.changedTouches[0];

    if (!touch) return;

    const distanceX = start.x - touch.clientX;
    const distanceY = start.y - touch.clientY;

    if (
      Math.abs(distanceX) < 50 ||
      Math.abs(distanceX) <= Math.abs(distanceY)
    ) {
      return;
    }

    lastSwipe.current = Date.now();

    if (distanceX > 0) {
      onNext();
    } else {
      onPrevious();
    }
  }

  return (
    <div
      className={styles.viewport}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={(event) => {
        if (event.touches.length > 1) {
          touchStart.current = null;
        }
      }}
      onTouchCancel={() => {
        touchStart.current = null;
      }}
    >
      <div
        className={`${styles.track} ${direction !== 0 ? styles.moving : ""}`}
        style={{
          transform: `translateX(${position}%)`,
        }}
        onTransitionEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            event.propertyName === "transform"
          ) {
            onTransitionEnd();
          }
        }}
      >
        {offsets.map((offset) => {
          const index = wrapIndex(currentIndex + offset, totalImages);

          return (
            <div
              key={offset}
              className={styles.slide}
              aria-hidden={offset !== 0}
            >
              <Image
                src={images[index]}
                alt={`${title} - Foto ${index + 1}`}
                fill
                unoptimized
                loading="eager"
                sizes="100vw"
                className={expanded ? styles.containedImage : styles.image}
              />
            </div>
          );
        })}
      </div>

      {onExpand && (
        <button
          type="button"
          className={styles.imageButton}
          aria-label={`Ampliar fotografia ${currentIndex + 1}`}
          onClick={(event) => {
            if (event.detail !== 0 && Date.now() - lastSwipe.current < 500) {
              return;
            }

            onExpand();
          }}
        />
      )}
    </div>
  );
}

export default function PropertyGallery({
  images,
  title,
}: PropertyGalleryProps) {
  const [slide, setSlide] = useState<SlideState>({
    index: 0,
    direction: 0,
  });

  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalImages = images.length;

  const currentIndex = wrapIndex(slide.index, totalImages);

  const moveSlide = useCallback(
    (direction: -1 | 1) => {
      if (totalImages < 2) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      setSlide((previous) => {
        if (previous.direction !== 0) {
          return previous;
        }

        if (reducedMotion) {
          return {
            index: wrapIndex(previous.index + direction, totalImages),
            direction: 0,
          };
        }

        return {
          ...previous,
          direction,
        };
      });
    },
    [totalImages],
  );

  const nextImage = useCallback(() => {
    moveSlide(1);
  }, [moveSlide]);

  const prevImage = useCallback(() => {
    moveSlide(-1);
  }, [moveSlide]);

  const finishTransition = useCallback(
    (expected: SlideState) => {
      setSlide((previous) => {
        if (previous !== expected || previous.direction === 0) {
          return previous;
        }

        return {
          index: wrapIndex(previous.index + previous.direction, totalImages),
          direction: 0,
        };
      });
    },
    [totalImages],
  );

  useEffect(() => {
    if (slide.direction === 0) return;

    const timeout = window.setTimeout(() => {
      finishTransition(slide);
    }, TRANSITION_TIMEOUT);

    return () => window.clearTimeout(timeout);
  }, [slide, finishTransition]);

  useEffect(() => {
    if (totalImages < 2 || isFullscreen || slide.direction !== 0) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let timeout: number | undefined;

    function scheduleAutoplay() {
      if (timeout !== undefined) {
        window.clearTimeout(timeout);
      }

      if (!reducedMotion.matches) {
        timeout = window.setTimeout(nextImage, AUTOPLAY_DELAY);
      }
    }

    scheduleAutoplay();

    reducedMotion.addEventListener("change", scheduleAutoplay);

    return () => {
      if (timeout !== undefined) {
        window.clearTimeout(timeout);
      }

      reducedMotion.removeEventListener("change", scheduleAutoplay);
    };
  }, [totalImages, isFullscreen, slide, nextImage]);

  function selectImage(index: number) {
    setSlide({
      index: wrapIndex(index, totalImages),
      direction: 0,
    });
  }

  function openFullscreen() {
    finishTransition(slide);
    setIsFullscreen(true);
  }

  function closeFullscreen() {
    finishTransition(slide);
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
            direction={slide.direction}
            onNext={nextImage}
            onPrevious={prevImage}
            onTransitionEnd={() => {
              if (!isFullscreen) {
                finishTransition(slide);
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
            direction={slide.direction}
            expanded
            onNext={nextImage}
            onPrevious={prevImage}
            onTransitionEnd={() => finishTransition(slide)}
          />
        </PropertyLightbox>
      )}
    </>
  );
}
