
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

type Article = {
  id: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  category: string | null;
  cover_image: string | null;
  is_premium: boolean;
  created_at: string;
};

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently published";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: article, error } = await supabase
    .from("articles")
    .select(
      "id, title, excerpt, content, category, cover_image, is_premium, created_at"
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error || !article) {
    notFound();
  }

  const story = article as Article;

  return (
    <main className="min-h-screen bg-[#f6f3ed] text-[#211f1b]">
      <header className="border-b border-black/15 bg-white">
        <div className="mx-auto max-w-4xl px-5 py-6">
          <Link
            href="/articles"
            className="text-sm font-bold tracking-wider text-[#92292d] hover:underline"
          >
            ← BACK TO ARTICLES
          </Link>

          <p className="mt-10 text-[10px] font-black tracking-[0.3em] text-[#9b292e]">
            THE DAILY EDIT
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-[10px] font-bold tracking-wider text-[#9b292e]">
            <span>{(story.category || "NEWS").toUpperCase()}</span>

            {story.is_premium && (
              <span className="bg-[#211f1b] px-3 py-1 text-white">
                PREMIUM
              </span>
            )}
          </div>

          <h1 className="mt-5 font-serif text-3xl font-bold leading-tight sm:text-5xl">
            {story.title}
          </h1>

          {story.excerpt && (
            <p className="mt-6 text-base leading-8 text-stone-600 sm:text-lg">
              {story.excerpt}
            </p>
          )}

          <p className="mt-6 text-xs text-stone-500">
            THE DAILY EDIT · {formatDate(story.created_at)}
          </p>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-10">
        {story.cover_image && (
          <div className="mb-10 overflow-hidden">
            <img
              src={story.cover_image}
              alt={story.title}
              className="max-h-[520px] w-full object-cover"
            />
          </div>
        )}

        {story.is_premium ? (
          <div className="border border-[#ded8cd] bg-white p-8 text-center">
            <h2 className="font-serif text-2xl font-bold">
              Premium Article
            </h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              This is a premium article. Please check the available
              subscription or purchase options to read the full story.
            </p>
          </div>
        ) : (
          <div className="whitespace-pre-wrap break-words font-serif text-base leading-8 text-[#302c27] sm:text-lg sm:leading-9">
            {story.content?.trim() ||
              story.excerpt ||
              "The full article content is not available yet."}
          </div>
        )}

        <div className="mt-14 border-t border-[#ded8cd] pt-7">
          <Link
            href="/articles"
            className="inline-block bg-[#92292d] px-6 py-3 text-xs font-bold tracking-wider text-white transition hover:bg-[#711c20]"
          >
            ← BACK TO ALL ARTICLES
          </Link>
        </div>
      </article>

      <footer className="mt-10 bg-[#211f1c] px-5 py-8 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} THE DAILY EDIT. All rights reserved.
      </footer>
    </main>
  );
}
