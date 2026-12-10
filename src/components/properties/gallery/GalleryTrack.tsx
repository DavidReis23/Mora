"use client";

import { useRef, type TouchEvent } from "react";

import Image from "next/image";

import { wrapIndex, type Direction } from "@/lib/properties/carousel";

import styles from "./PropertyGallery.module.css";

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

export default function GalleryTrack({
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
