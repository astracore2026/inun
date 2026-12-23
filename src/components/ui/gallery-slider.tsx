"use client";

import Image from "next/image";
import { useCallback, useId, useRef, useState } from "react";

export type GallerySlide = {
  src: string;
  alt: string;
  caption: string;
  fit?: "cover" | "contain";
};

type GallerySliderProps = {
  slides: GallerySlide[];
  labels: {
    label: string;
    prev: string;
    next: string;
    of: string;
    thumb: string;
  };
};

export function GallerySlider({ slides, labels }: GallerySliderProps) {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const labelId = useId();
  const count = slides.length;
  const slide = slides[index];

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex((next + count) % count);
    },
    [count],
  );

  if (!slide) return null;

  const status = labels.of
    .replace("{n}", String(index + 1))
    .replace("{total}", String(count));

  return (
    <div className="gallery" aria-roledescription="carousel" aria-labelledby={labelId}>
      <p id={labelId} className="sr-only">
        {labels.label}
      </p>
      <div
        className={`gallery-stage${slide.fit === "contain" ? " is-contain" : ""}`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(index - 1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(index + 1);
          }
        }}
        onPointerDown={(event) => {
          startX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (startX.current === null) return;
          const delta = event.clientX - startX.current;
          startX.current = null;
          if (Math.abs(delta) < 48) return;
          go(delta < 0 ? index + 1 : index - 1);
        }}
      >
        <Image
          src={slide.src}
          alt={slide.alt}
          fill
          sizes="(max-width: 980px) 100vw, 1440px"
          className="gallery-photo"
          priority={index === 0}
        />
        {count > 1 ? (
          <div className="gallery-nav">
            <button
              type="button"
              className="gallery-btn"
              onClick={() => go(index - 1)}
              aria-label={labels.prev}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="gallery-btn"
              onClick={() => go(index + 1)}
              aria-label={labels.next}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : null}
      </div>
      <div className="gallery-meta">
        <p>{slide.caption}</p>
        <p className="gallery-count" aria-live="polite">
          {status}
        </p>
      </div>
      {count > 1 ? (
        <div className="gallery-thumbs" role="tablist" aria-label={labels.label}>
          {slides.map((item, itemIndex) => (
            <button
              key={`${item.src}-${itemIndex}`}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              aria-label={labels.thumb.replace("{n}", String(itemIndex + 1))}
              className={itemIndex === index ? "is-active" : undefined}
              onClick={() => setIndex(itemIndex)}
            >
              <Image
                src={item.src}
                alt=""
                width={160}
                height={100}
                sizes="112px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
