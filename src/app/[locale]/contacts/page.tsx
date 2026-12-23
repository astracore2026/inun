import Link from "next/link";
import { notFound } from "next/navigation";

import { ContactForm } from "@/components/contacts/contact-form";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { contactsConfig } from "@/config/contacts";
import { routes } from "@/config/routes";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, contactPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contacts">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.contacts.title,
    description: dict.contacts.description,
    path: routes.contacts,
  });
}

export default async function ContactsPage({
  params,
}: PageProps<"/[locale]/contacts">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const topics = [
    dict.contacts.form.o1,
    dict.contacts.form.o2,
    dict.contacts.form.o3,
    dict.contacts.form.o4,
    dict.contacts.form.o5,
    dict.contacts.form.o6,
  ];
  const asks = [
    dict.contacts.a1,
    dict.contacts.a2,
    dict.contacts.a3,
    dict.contacts.a4,
  ];

  return (
    <>
      <JsonLd
        data={[
          contactPageJsonLd(locale, dict),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.contacts.crumb, path: routes.contacts },
          ]),
        ]}
      />
      <main className="page-main">
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <span aria-current="page">{dict.contacts.crumb}</span>
          </nav>
          <section className="split contacts-split">
            <div className="contact-details">
              <p className="kicker">{dict.contacts.kicker}</p>
              <h1>{dict.contacts.h1}</h1>
              <p className="lead">{dict.contacts.lead}</p>
              <p>
                <strong>{dict.contacts.email}</strong>
                <br />
                <a className="link" href={`mailto:${contactsConfig.email}`}>
                  {contactsConfig.email}
                </a>
              </p>
              <p>
                <strong>{dict.contacts.phone}</strong>
                <br />
                <a className="link" href={`tel:${contactsConfig.phoneHref}`}>
                  {contactsConfig.phone}
                </a>
              </p>
              <p>
                <strong>Facebook</strong>
                <br />
                <a
                  className="link"
                  href={contactsConfig.facebook}
                  rel="noopener noreferrer"
                >
                  facebook.com/innovateuni
                </a>
              </p>
              <p>
                <strong>{dict.contacts.address}</strong>
                <br />
                {dict.contacts.addr}
              </p>
            </div>
            <ContactForm
              to={contactsConfig.email}
              labels={{
                title: dict.contacts.form.h,
                name: dict.contacts.form.name,
                email: dict.contacts.email,
                topic: dict.contacts.form.topic,
                topics,
                message: dict.contacts.form.msg,
                send: dict.contacts.form.send,
                ready: dict.contacts.form.ready,
                errors: dict.contacts.form.errors,
              }}
            />
          </section>
          <section className="contacts-ask">
            <h2>{dict.contacts.ask}</h2>
            <div className="values">
              {asks.map((item) => (
                <div key={item.h}>
                  <h3>{item.h}</h3>
                  <p className="muted">{item.p}</p>
                </div>
              ))}
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}
