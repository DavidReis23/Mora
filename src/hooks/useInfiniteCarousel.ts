"use client";

import { useCallback, useEffect, useState } from "react";

import { wrapIndex, type Direction } from "@/lib/properties/carousel";

const AUTOPLAY_DELAY = 3000;
const TRANSITION_TIMEOUT = 550;

type SlideState = {
  index: number;
  direction: Direction;
};

export function useInfiniteCarousel(totalImages: number, paused = false) {
  const [slide, setSlide] = useState<SlideState>({
    index: 0,
    direction: 0,
  });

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

  const finishTransition = useCallback(() => {
    setSlide((previous) => {
      if (previous !== slide || previous.direction === 0) {
        return previous;
      }

      return {
        index: wrapIndex(previous.index + previous.direction, totalImages),
        direction: 0,
      };
    });
  }, [slide, totalImages]);

  useEffect(() => {
    if (slide.direction === 0) return;

    const timeout = window.setTimeout(finishTransition, TRANSITION_TIMEOUT);

    return () => window.clearTimeout(timeout);
  }, [slide, finishTransition]);

  useEffect(() => {
    if (totalImages < 2 || paused || slide.direction !== 0) {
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
  }, [totalImages, paused, slide, nextImage]);

  function selectImage(index: number) {
    setSlide({
      index: wrapIndex(index, totalImages),
      direction: 0,
    });
  }

  return {
    currentIndex,
    direction: slide.direction,
    nextImage,
    prevImage,
    selectImage,
    finishTransition,
  };
}
