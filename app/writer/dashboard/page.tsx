
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function WriterDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/writer/register");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .single();

  const { data: articles } = await supabase
    .from("articles")
    .select("id, title, status, is_premium, created_at")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false });

  const totalArticles = articles?.length ?? 0;

  const publishedArticles =
    articles?.filter((article) => article.status === "published").length ?? 0;

  const pendingArticles =
    articles?.filter((article) => article.status === "submitted").length ?? 0;

  return (
    <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#1c1b19]">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm font-bold tracking-widest">
          THE DAILY EDIT
        </Link>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#9a7650]">
              WRITER DASHBOARD
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Welcome, {profile?.display_name || "Writer"}
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Manage your articles and track your publishing activity.
            </p>
          </div>

          <Link
            href="/writer/articles/new"
            className="rounded-lg bg-[#1c1b19] px-5 py-3 text-sm font-semibold text-white"
          >
            + Write an Article
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-black/10 bg-white p-6">
            <p className="text-sm text-gray-500">Total Articles</p>
            <p className="mt-2 text-3xl font-bold">{totalArticles}</p>
          </div>

          <div className="rounded-xl border border-black/10 bg-white p-6">
            <p className="text-sm text-gray-500">Published</p>
            <p className="mt-2 text-3xl font-bold">{publishedArticles}</p>
          </div>

          <div className="rounded-xl border border-black/10 bg-white p-6">
            <p className="text-sm text-gray-500">Under Review</p>
            <p className="mt-2 text-3xl font-bold">{pendingArticles}</p>
          </div>
        </div>

        <section className="mt-10 rounded-xl border border-black/10 bg-white p-6">
          <h2 className="text-xl font-bold">Your Articles</h2>

          {!articles || articles.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-600">
                You have not written any articles yet.
              </p>

              <Link
                href="/writer/articles/new"
                className="mt-4 inline-block text-sm font-semibold underline"
              >
                Create your first article
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{article.title}</h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {article.is_premium ? "Premium" : "Free"} ·{" "}
                      {new Date(article.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize">
                      {article.status}
                    </span>

                    {["draft", "submitted"].includes(article.status) && (
                      <Link
                        href={`/writer/articles/${article.id}/edit`}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-100"
                      >
                        Edit
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} THE DAILY EDIT
        </p>
      </div>
    </main>
  );
}
