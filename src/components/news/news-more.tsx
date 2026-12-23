"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type NewsCard = {
  slug: string;
  href: string;
  image: string;
  width: number;
  height: number;
  imageFit?: "cover" | "contain";
  alt: string;
  date: string;
  title: string;
  excerpt: string;
};

const INITIAL_COUNT = 6;
const STEP = 6;

export function NewsMore({
  stories,
  moreLabel,
}: {
  stories: NewsCard[];
  moreLabel: string;
}) {
  const [visible, setVisible] = useState(INITIAL_COUNT);
  const shown = stories.slice(0, visible);
  const hasMore = visible < stories.length;

  return (
    <>
      <div className="news-grid">
        {shown.map((story) => (
          <Link key={story.slug} className="news-card" href={story.href}>
            {story.image ? (
              <span className="news-card-media">
                <Image
                  className={story.imageFit === "contain" ? "is-contain" : undefined}
                  src={story.image}
                  alt={story.alt}
                  width={story.width}
                  height={story.height}
                />
              </span>
            ) : null}
            <p className="muted">{story.date}</p>
            <h2>{story.title}</h2>
            <p className="muted">{story.excerpt}</p>
          </Link>
        ))}
      </div>
      {hasMore ? (
        <p className="news-more">
          <button
            className="btn"
            type="button"
            onClick={() => setVisible((count) => count + STEP)}
          >
            {moreLabel}
          </button>
        </p>
      ) : null}
    </>
  );
}
