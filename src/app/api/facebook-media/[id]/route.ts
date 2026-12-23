const CRAWLER_UA =
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";

async function readImage(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": CRAWLER_UA,
      Accept: "image/jpeg,image/*",
    },
    next: { revalidate: 86400 },
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/")) return null;
  return response;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!/^\d{5,24}$/.test(id)) {
    return new Response("Not found", { status: 404 });
  }

  const sources = [
    `https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=${id}`,
    `https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=${id}&get_thumbnail=1`,
  ];

  for (const source of sources) {
    const image = await readImage(source);
    if (!image) continue;
    return new Response(image.body, {
      headers: {
        "Content-Type": image.headers.get("content-type") ?? "image/jpeg",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  }

  return new Response("Not found", { status: 404 });
}
