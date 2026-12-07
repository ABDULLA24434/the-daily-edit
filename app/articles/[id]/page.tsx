
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Articles | THE DAILY EDIT",
  description:
    "Read original articles and perspectives published by THE DAILY EDIT writers.",
};

export const dynamic = "force-dynamic";

type Article = {
  id: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  cover_image: string | null;
  is_premium: boolean;
  created_at: string;
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently published";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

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
    <main className="min-h-screen bg-[#f6f3ed] text-[#211f1b]">
      <header className="border-b border-black/15">
        <div className="mx-auto max-w-6xl px-5 py-5">
          <Link
            href="/"
            className="text-sm font-bold tracking-wider text-[#92292d] hover:underline"
          >
            ← THE DAILY EDIT
          </Link>

          <div className="py-12 text-center">
            <p className="text-[10px] font-black tracking-[0.3em] text-[#9b292e]">
              THE DAILY EDIT
            </p>

            <h1 className="mt-4 font-serif text-4xl font-bold sm:text-6xl">
              Published Articles
              <span className="text-[#9b292e]">.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-stone-500">
              Original stories, ideas and perspectives from THE DAILY EDIT
              writers.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12">
        {error ? (
          <div className="border border-red-200 bg-white p-8 text-center">
            <h2 className="font-serif text-2xl font-bold">
              Articles are temporarily unavailable.
            </h2>
            <p className="mt-3 text-sm text-stone-500">
              Please try again later.
            </p>
          </div>
        ) : articles.length === 0 ? (
          <div className="border border-[#ded8cd] bg-white px-6 py-16 text-center">
            <h2 className="font-serif text-2xl font-bold">
              No published articles yet.
            </h2>
            <p className="mt-3 text-sm text-stone-500">
              New articles will appear here after they are reviewed and
              published.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block bg-[#92292d] px-6 py-3 text-xs font-bold tracking-wider text-white hover:bg-[#711c20]"
            >
              BACK TO HOME
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between border-b border-black/15 pb-4">
              <h2 className="font-serif text-2xl font-bold">
                Latest publications
              </h2>
              <span className="text-[10px] font-bold tracking-wider text-stone-500">
                {articles.length} ARTICLES
              </span>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="flex min-w-0 flex-col overflow-hidden border border-[#ded8cd] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={`/articles/${article.id}`}
                    className="group block"
                  >
                    <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[#e8e2d8]">
                      {article.cover_image ? (
                        <img
                          src={article.cover_image}
                          alt={article.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="text-center">
                          <span className="font-serif text-6xl text-[#9a292d]/70">
                            TDE
                          </span>
                          <p className="mt-2 text-[9px] font-bold tracking-[0.3em] text-[#74675c]">
                            THE DAILY EDIT
                          </p>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2 text-[9px] font-black tracking-[0.16em] text-[#9b292e]">
                      <span>
                        {(article.category || "News").toUpperCase()}
                      </span>

                      {article.is_premium && (
                        <>
                          <span>·</span>
                          <span>PREMIUM</span>
                        </>
                      )}
                    </div>

                    <Link href={`/articles/${article.id}`}>
                      <h2 className="mt-3 font-serif text-xl font-bold leading-snug transition hover:text-[#92292d]">
                        {article.title}
                      </h2>
                    </Link>

                    <p className="mt-3 line-clamp-3 text-xs leading-6 text-stone-500">
                      {article.excerpt ||
                        "Read this article from THE DAILY EDIT."}
                    </p>

                    <div className="mt-auto border-t border-[#ded8cd] pt-4">
                      <p className="text-[10px] text-stone-500">
                        THE DAILY EDIT · {formatDate(article.created_at)}
                      </p>

                      <Link
                        href={`/articles/${article.id}`}
                        className="mt-4 inline-block text-[10px] font-bold tracking-[0.15em] text-[#9b292e] underline underline-offset-4"
                      >
                        READ ARTICLE →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <footer className="mt-10 bg-[#211f1c] px-5 py-8 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} THE DAILY EDIT. All rights reserved.
        <div className="mt-4">
          <Link href="/" className="text-white hover:underline">
            Back to Home
          </Link>
        </div>
      </footer>
    </main>
  );
}
