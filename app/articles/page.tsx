
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

type Article = {
  id: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  cover_image: string | null;
  is_premium: boolean;
  created_at: string;
};

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(
      "id, title, excerpt, category, cover_image, is_premium, created_at"
    )
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const articles = (data ?? []) as Article[];

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#202020]">
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-wider text-red-800"
        >
          ← THE DAILY EDIT
        </Link>

        <header className="mb-10 mt-8 border-y border-gray-300 py-8">
          <p className="mb-3 text-xs font-bold tracking-[0.25em] text-red-800">
            THE DAILY EDIT • WRITERS
          </p>

          <h1 className="font-serif text-4xl font-bold md:text-5xl">
            Published Articles
          </h1>

          <p className="mt-3 text-sm text-gray-600">
            Stories and insights from our contributors.
          </p>
        </header>

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            Unable to load articles right now. Please try again later.
          </div>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="font-serif text-2xl font-bold">
              No published articles yet
            </h2>

            <p className="mt-3 text-sm text-gray-600">
              Please check back soon for new stories.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block font-semibold text-red-800 underline"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.id}`}
                className="group overflow-hidden border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                {article.cover_image ? (
                  <img
                    src={article.cover_image}
                    alt={article.title}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-[#eeeae3]">
                    <span className="font-serif text-2xl font-bold text-gray-400">
                      THE DAILY EDIT
                    </span>
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-red-800">
                      {article.category || "General"}
                    </span>

                    {article.is_premium && (
                      <span className="bg-[#202020] px-2 py-1 text-white">
                        PREMIUM
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-xl font-bold leading-snug group-hover:text-red-800">
                    {article.title}
                  </h2>

                  {article.excerpt && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                      {article.excerpt}
                    </p>
                  )}

                  <p className="mt-5 text-xs text-gray-500">
                    {new Date(article.created_at).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </p>

                  <p className="mt-4 text-xs font-bold tracking-wider text-red-800">
                    READ ARTICLE →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
