import Link from "next/link";

import { Container } from "@/components/layout/container";
import { contactsConfig } from "@/config/contacts";
import { navigation } from "@/config/navigation";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type FooterProps = {
  locale: Locale;
  dict: Dictionary;
};

export function Footer({ locale, dict }: FooterProps) {
  const addressLines = dict.footer.addr.split("\n");

  return (
    <footer className="footer">
      <Container className="footer-grid">
        <div>
          <strong>{dict.footer.org}</strong>
          <p className="muted">
            {addressLines.map((line, index) => (
              <span key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </span>
            ))}
          </p>
        </div>
        {navigation.footer.map((column) => (
          <div key={column[0].href}>
            {column.map((item) => (
              <Link key={item.href} href={localePath(locale, item.href)}>
                {dict.nav[item.key]}
              </Link>
            ))}
            {column[0].key === "contacts" ? (
              <a href={contactsConfig.facebook}>Facebook</a>
            ) : null}
          </div>
        ))}
      </Container>
    </footer>
  );
}
