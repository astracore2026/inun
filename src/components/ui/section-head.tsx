import Link from "next/link";

type SectionHeadProps = {
  kicker?: string;
  title: string;
  href?: string;
  linkLabel?: string;
};

export function SectionHead({
  kicker,
  title,
  href,
  linkLabel,
}: SectionHeadProps) {
  return (
    <div className="section-head">
      <div>
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h2>{title}</h2>
      </div>
      {href && linkLabel ? (
        <Link className="link" href={href}>
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
