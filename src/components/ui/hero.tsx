import Image from "next/image";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";

type HeroProps = {
  kicker: string;
  title: string;
  lead: string;
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
  priority?: boolean;
  children?: ReactNode;
};

export function Hero({
  kicker,
  title,
  lead,
  image,
  imageAlt,
  imageFit = "cover",
  priority = false,
  children,
}: HeroProps) {
  return (
    <Container className="hero">
      <div>
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {children}
      </div>
      <Image
        className={`hero-photo${imageFit === "contain" ? " is-contain" : ""}`}
        src={image}
        alt={imageAlt}
        width={900}
        height={460}
        priority={priority}
      />
    </Container>
  );
}
