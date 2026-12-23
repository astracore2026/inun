import Link from "next/link";
import type { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "ghost";
  className?: string;
};

export function ButtonLink({
  href,
  children,
  variant = "solid",
  className,
}: ButtonLinkProps) {
  const classes = ["btn", variant === "ghost" ? "btn-ghost" : "", className]
    .filter(Boolean)
    .join(" ");

  const isExternal = href.startsWith("http://") || href.startsWith("https://");

  if (href.startsWith("#") || isExternal) {
    return (
      <a
        className={classes}
        href={href}
        {...(isExternal ? { rel: "noreferrer", target: "_blank" } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <Link className={classes} href={href}>
      {children}
    </Link>
  );
}
