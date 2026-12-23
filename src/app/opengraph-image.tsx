import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";
import { defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const dict = getDictionary(defaultLocale);

export const alt = dict.meta.title;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#171717",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 28, opacity: 0.7 }}>{siteConfig.name}</div>
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 16 }}>
          {dict.meta.title}
        </div>
        <div style={{ fontSize: 32, marginTop: 24, opacity: 0.8 }}>
          {dict.meta.description}
        </div>
      </div>
    ),
    size,
  );
}
