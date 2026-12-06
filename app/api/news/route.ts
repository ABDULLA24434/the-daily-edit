
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FEEDS = [
  { name: "The Hindu", category: "India", url: "https://www.thehindu.com/news/national/feeder/default.rss" },
  { name: "The Indian Express", category: "India", url: "https://indianexpress.com/section/india/feed/" },
  { name: "BBC News", category: "World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { name: "BBC Technology", category: "Technology", url: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
  { name: "The Guardian Business", category: "Business", url: "https://www.theguardian.com/business/rss" },
  { name: "The Guardian Science", category: "Science", url: "https://www.theguardian.com/science/rss" },
];

type Story = {
  id: string;
  title: string;
  description: string;
  link: string;
  source: string;
  category: string;
  publishedAt: string;
  image: string;
};

function decode(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n: string) =>
      String.fromCharCode(Number(n))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) =>
      String.fromCharCode(parseInt(n, 16))
    );
}

function cleanText(value: string): string {
  return decode(value)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tag(item: string, name: string): string {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const match = item.match(
    new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}\\s*>`, "i")
  );

  return match?.[1] ? cleanText(match[1]) : "";
}

function extractImage(item: string): string {
  const patterns = [
    /<(?:media:content|media:thumbnail|enclosure)\b[^>]*>/gi,
    /<img\b[^>]*>/gi,
    /<image\b[^>]*>[\s\S]*?<\/image>/gi,
  ];

  for (const pattern of patterns) {
    const matches = item.match(pattern) ?? [];

    for (const element of matches) {
      const urlMatch =
        element.match(/\burl\s*=\s*["']([^"']+)["']/i) ||
        element.match(/\bsrc\s*=\s*["']([^"']+)["']/i) ||
        element.match(/<url[^>]*>([\s\S]*?)<\/url>/i);

      if (!urlMatch?.[1]) continue;

      const value = decode(urlMatch[1]).trim();

      try {
        const parsed = new URL(value);

        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
          return parsed.toString();
        }
      } catch {
        // Ignore invalid image URLs.
      }
    }
  }

  return "";
}

function parseFeed(
  xml: string,
  source: string,
  category: string
): Story[] {
  const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const entries = items.length
    ? items
    : xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? [];

  return entries.slice(0, 20).map((item) => {
    const title = tag(item, "title");

    const description =
      tag(item, "description") ||
      tag(item, "summary") ||
      tag(item, "content:encoded") ||
      tag(item, "content");

    const linkTag = item.match(
      /<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i
    );

    const link = tag(item, "link") || linkTag?.[1] || "";

    const publishedAt =
      tag(item, "pubDate") ||
      tag(item, "published") ||
      tag(item, "updated");

    const id = link || `${source}-${title}`;

    return {
      id,
      title,
      description: description.slice(0, 450),
      link,
      source,
      category,
      publishedAt,
      image: extractImage(item),
    };
  }).filter((story) => story.title && story.link.startsWith("http"));
}

export async function GET() {
  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const response = await fetch(feed.url, {
        headers: {
          "User-Agent": "TheDailyEdit/1.0 (news reader)",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
        signal: AbortSignal.timeout(10000),
        next: { revalidate: 300 },
      });

      if (!response.ok) {
        throw new Error(`${feed.name}: HTTP ${response.status}`);
      }

      const xml = await response.text();

      return parseFeed(xml, feed.name, feed.category);
    })
  );

  const rssStories = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : []
  );

  // Fetch articles published by writers and approved by admin.
  let writerStories: Story[] = [];

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("articles")
      .select("id, title, excerpt, category, cover_image, created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("Published articles fetch error:", error.message);
    } else {
      writerStories = (data ?? []).map((article) => ({
        id: `writer-${article.id}`,
        title: article.title,
        description: article.excerpt ?? "",
        link: `/articles/${article.id}`,
        source: "THE DAILY EDIT",
        category: article.category ?? "India",
        publishedAt: article.created_at,
        image: article.cover_image ?? "",
      }));
    }
  } catch (error) {
    console.error("Supabase connection error:", error);
  }

  const allStories = [...writerStories, ...rssStories];

  const unique = Array.from(
    new Map(allStories.map((story) => [story.id, story])).values()
  ).sort(
    (a, b) =>
      (Date.parse(b.publishedAt) || 0) -
      (Date.parse(a.publishedAt) || 0)
  );

  return NextResponse.json(
    {
      stories: unique,
      updatedAt: new Date().toISOString(),
      sourcesAvailable: results.filter(
        (result) => result.status === "fulfilled"
      ).length,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}
