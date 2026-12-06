
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

type Article = {
  id: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  cover_image: string | null;
  is_premium: boolean;
  created_at: string;
  content?: string | null;
};

export const dynamic = "force-dynamic";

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
      "id, title, excerpt, category, cover_image, is_premium, created_at"
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error || !article) {
    notFound();
  }

  let content: string | null = null;

  // Fetch full content only for free articles.
  if (!article.is_premium) {
    const { data: fullArticle, error: contentError } = await supabase
      .from("articles")
      .select("content")
      .eq("id", id)
      .eq("status", "published")
      .maybeSingle();

    if (!contentError) {
      content = fullArticle?.content ?? null;
    }
  }

  const formattedDate = new Date(article.created_at).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#1c1b19]">
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <a
          href="/"
          className="mb-10 inline-block text-sm font-semibold tracking-wide text-gray-600 hover:text-black"
        >
          ← BACK TO HOME
        </a>

        <article>
          <div className="mb-5 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
            <span>{article.category || "News"}</span>
            <span>•</span>
            <span>THE DAILY EDIT</span>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>

          <h1 className="mb-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mb-8 text-lg leading-relaxed text-gray-600 sm:text-xl">
              {article.excerpt}
            </p>
          )}

          {article.cover_image && (
            <div className="mb-10 overflow-hidden rounded-xl">
              <img
                src={article.cover_image}
                alt={article.title}
                className="max-h-[520px] w-full object-cover"
              />
            </div>
          )}

          {article.is_premium ? (
            <section className="rounded-xl border border-amber-300 bg-amber-50 p-7 text-center">
              <div className="mb-3 text-3xl">🔒</div>
              <h2 className="mb-3 text-2xl font-bold text-gray-900">
                Premium Article
              </h2>
              <p className="mx-auto max-w-xl leading-relaxed text-gray-700">
                This article is available as premium content. Premium reading
                and payment access will be available soon on THE DAILY EDIT.
              </p>
            </section>
          ) : (
            <div className="whitespace-pre-wrap break-words text-base leading-8 text-gray-800">
              {content || "Article content is not available yet."}
            </div>
          )}
        </article>

        <footer className="mt-16 border-t border-gray-300 pt-6 text-sm text-gray-500">
          © {new Date().getFullYear()} THE DAILY EDIT. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
