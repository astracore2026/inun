import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { defaultLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default function manifest(): MetadataRoute.Manifest {
  const dict = getDictionary(defaultLocale);

  return {
    name: dict.meta.title,
    short_name: siteConfig.name,
    description: dict.meta.description,
    start_url: localePath(defaultLocale),
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    lang: defaultLocale,
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
