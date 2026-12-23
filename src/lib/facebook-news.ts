import { cacheLife } from "next/cache";

import type { Locale } from "@/i18n/config";
import type { NewsItem } from "@/data/types";

const PAGE_URL = "https://www.facebook.com/innovateuni";
const PAGE_ID = process.env.FACEBOOK_PAGE_ID ?? "646120772686109";
const PLUGIN_URL =
  "https://www.facebook.com/plugins/page.php?href=" +
  encodeURIComponent(PAGE_URL) +
  "&tabs=timeline&width=500&height=1800&small_header=true&adapt_container_width=true&hide_cover=true&show_facepile=false";

const REQUEST_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "uk-UA,uk;q=0.9,en;q=0.8",
};

const CRAWLER_HEADERS = {
  "User-Agent":
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  Accept: "text/html",
  "Accept-Language": "uk-UA,uk;q=0.9,en;q=0.8",
};

type PluginPost = {
  message?: string | null;
  createdTime?: number;
  photoURL?: string | null;
  photoWidth?: number | null;
  photoHeight?: number | null;
};

type GraphPost = {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  full_picture?: string;
};

function decodeJsonString(value: string) {
  return JSON.parse(`"${value}"`) as string;
}

function mediaPath(id: string) {
  return `/api/facebook-media/${id}`;
}

function postChunk(html: string, start: number, end: number) {
  return html.slice(start, end).replace(/\\\//g, "/");
}

function readStoryMessage(chunk: string) {
  const strategy = chunk.indexOf("CometFeedStoryDefaultMessageRenderingStrategy");
  const from = strategy >= 0 ? strategy : 0;
  const match = chunk
    .slice(from)
    .match(/"text":"((?:\\.|[^"\\])*)"/);
  if (!match?.[1]) return "";
  try {
    return decodeJsonString(match[1]).trim();
  } catch {
    return "";
  }
}

function readStoryMedia(chunk: string) {
  const viewer = chunk.match(/"viewer_image":\{"height":(\d+),"width":(\d+)/);
  const photo = chunk.match(
    /"photo_image":\{"uri":"https:\/\/lookaside\.fbsbx\.com\/lookaside\/crawler\/media\/\?media_id=(\d+)","height":(\d+),"width":(\d+)\}/,
  );
  const image = chunk.match(
    /"image":\{"uri":"https:\/\/lookaside\.fbsbx\.com\/lookaside\/crawler\/media\/\?media_id=(\d+)","height":(\d+),"width":(\d+)\}/,
  );
  const video = chunk.match(
    /thumbnailImage":\{"uri":"https:\/\/lookaside\.fbsbx\.com\/lookaside\/crawler\/media\/\?media_id=(\d+)/,
  );

  const source = photo ?? image;
  if (source) {
    return {
      id: source[1],
      width: viewer ? Number(viewer[2]) : Number(source[3]),
      height: viewer ? Number(viewer[1]) : Number(source[2]),
    };
  }
  if (video) {
    return { id: video[1], width: 1920, height: 1080 };
  }
  return null;
}

function readStoryLink(chunk: string) {
  const match = chunk.match(
    /https:\/\/www\.facebook\.com\/innovateuni\/(?:posts|videos)\/[^"?]+/,
  );
  return match?.[0] ?? PAGE_URL;
}

async function fetchPageNews(): Promise<NewsItem[]> {
  "use cache";
  cacheLife("minutes");

  const response = await fetch(`${PAGE_URL}/`, {
    headers: CRAWLER_HEADERS,
  });
  if (!response.ok) {
    throw new Error(`Facebook page responded ${response.status}`);
  }

  const html = await response.text();
  const matches = [
    ...html.matchAll(/"post_id":"(\d+)","creation_time":(\d+)/g),
  ];
  const posts: NewsItem[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const postId = match[1];
    const createdTime = Number(match[2]);
    if (!postId || !createdTime || seen.has(postId)) continue;
    seen.add(postId);

    const start = match.index ?? 0;
    const next = matches
      .slice(index + 1)
      .find((item) => item[1] !== postId);
    const end = next?.index ?? html.length;
    const chunk = postChunk(html, start, end);
    const media = readStoryMedia(chunk);
    const item = toNewsItem({
      slug: String(createdTime),
      message: readStoryMessage(chunk),
      createdAt: new Date(createdTime * 1000).toISOString(),
      image: media ? mediaPath(media.id) : "",
      width: media?.width || 1200,
      height: media?.height || 800,
      facebook: readStoryLink(chunk),
    });
    if (item) posts.push(item);
  }

  if (posts.length === 0) throw new Error("Facebook page has no posts");
  return posts;
}

function readJsonArray(source: string, start: number) {
  let depth = 0;
  let inString = false;
  let escape = false;

  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (inString) {
      if (escape) escape = false;
      else if (char === "\\") escape = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "[") depth += 1;
    else if (char === "]") {
      depth -= 1;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }

  throw new Error("Facebook feed is incomplete");
}

function toNewsItem(input: {
  slug: string;
  message: string;
  createdAt: string;
  image: string;
  width: number;
  height: number;
  facebook: string;
}): NewsItem | null {
  const message = input.message.trim();
  if (!message) return null;
  return {
    slug: input.slug,
    message,
    createdAt: input.createdAt,
    image: input.image,
    width: input.width,
    height: input.height,
    facebook: input.facebook || PAGE_URL,
  };
}

async function fetchGraphNews(): Promise<NewsItem[] | null> {
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!token) return null;

  const posts: NewsItem[] = [];
  let url =
    `https://graph.facebook.com/v21.0/${PAGE_ID}/posts` +
    `?fields=id,message,created_time,permalink_url,full_picture&limit=25` +
    `&access_token=${encodeURIComponent(token)}`;

  for (let page = 0; page < 2 && url; page += 1) {
    const response = await fetch(url, { next: { revalidate: 600 } });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      data?: GraphPost[];
      paging?: { next?: string };
    };

    for (const post of payload.data ?? []) {
      const item = toNewsItem({
        slug: post.id,
        message: post.message ?? "",
        createdAt: post.created_time,
        image: post.full_picture ?? "",
        width: 1200,
        height: 800,
        facebook: post.permalink_url ?? PAGE_URL,
      });
      if (item) posts.push(item);
    }

    url = payload.paging?.next ?? "";
  }

  return posts;
}

async function fetchPluginNews(): Promise<NewsItem[]> {
  const response = await fetch(PLUGIN_URL, {
    headers: REQUEST_HEADERS,
    next: { revalidate: 600 },
  });
  if (!response.ok) {
    throw new Error(`Facebook plugin responded ${response.status}`);
  }

  const html = await response.text();
  const marker = html.indexOf('"timelinePosts":');
  if (marker < 0) throw new Error("Facebook plugin has no posts");
  const start = html.indexOf("[", marker);
  const posts = JSON.parse(readJsonArray(html, start)) as PluginPost[];

  return posts.flatMap((post) => {
    if (!post.createdTime) return [];
    const item = toNewsItem({
      slug: String(post.createdTime),
      message: post.message ?? "",
      createdAt: new Date(post.createdTime * 1000).toISOString(),
      image: post.photoURL ?? "",
      width: post.photoWidth || 800,
      height: post.photoHeight || 600,
      facebook: PAGE_URL,
    });
    return item ? [item] : [];
  });
}

export async function getFacebookNews(): Promise<NewsItem[]> {
  try {
    const graphPosts = await fetchGraphNews();
    if (graphPosts && graphPosts.length > 0) return graphPosts;
  } catch {
    // Page HTML is the public source when Graph API is unavailable.
  }

  try {
    return await fetchPageNews();
  } catch {
    try {
      return await fetchPluginNews();
    } catch {
      return [];
    }
  }
}

export async function getFacebookNewsItem(slug: string) {
  const posts = await getFacebookNews();
  return posts.find((post) => post.slug === slug);
}

export function newsTitle(message: string) {
  return (
    message
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean) ?? message.trim()
  );
}

export function newsExcerpt(message: string) {
  const lines = message
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const text = lines.slice(1).join(" ") || lines[0] || "";
  return text.length > 180 ? `${text.slice(0, 177).trim()}...` : text;
}

export function newsParagraphs(message: string) {
  const lines = message
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const title = newsTitle(message);
  return lines[0] === title ? lines.slice(1) : lines;
}

export function formatNewsDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "uk-UA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Kyiv",
  }).format(new Date(value));
}
