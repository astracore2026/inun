import Image from "next/image";
import Link from "next/link";

type MediaRowProps = {
  id?: string;
  image: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  meta?: string;
  title: string;
  titleAs?: "h2" | "h3";
  text?: string;
  href?: string;
  more?: string;
};

export function MediaRow({
  id,
  image,
  imageAlt = "",
  imageFit = "cover",
  meta,
  title,
  titleAs = "h3",
  text,
  href,
  more,
}: MediaRowProps) {
  const Title = titleAs;
  const body = (
    <>
      <Image
        className={imageFit === "contain" ? "is-contain" : undefined}
        src={image}
        alt={imageAlt}
        width={400}
        height={240}
      />
      <div>
        {meta ? <p className="muted">{meta}</p> : null}
        <Title>{title}</Title>
        {text ? <p className="muted">{text}</p> : null}
        {more ? <span className="row-more">{more}</span> : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Link className="row" href={href} id={id}>
        {body}
      </Link>
    );
  }

  return (
    <article className="row" id={id}>
      {body}
    </article>
  );
}
