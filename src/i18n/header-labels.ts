import type { HeaderLabels } from "@/components/layout/header";
import type { Dictionary } from "@/i18n/dictionaries";

export function getHeaderLabels(dict: Dictionary): HeaderLabels {
  return {
    brand: dict.brand.name,
    navMain: dict.nav.main,
    links: {
      about: dict.nav.about,
      members: dict.nav.members,
      projects: dict.nav.projects,
      news: dict.nav.news,
      wartime: dict.nav.wartime,
    },
    write: dict.nav.write,
    contacts: dict.nav.contacts,
    contactKicker: dict.contacts.kicker,
    lang: dict.lang.label,
    menuOpen: dict.menu.open,
    menuClose: dict.menu.close,
    emailLabel: dict.contacts.email,
    phoneLabel: dict.contacts.phone,
    addressLabel: dict.contacts.address,
    address: dict.contacts.addr,
    socialLabel: dict.menu.social,
  };
}
