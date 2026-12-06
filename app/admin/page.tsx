
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/writer/register");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, display_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return (
      <main className="min-h-screen bg-[#f8f7f4] p-8">
        <div className="mx-auto mt-20 max-w-xl rounded-2xl bg-white p-8 text-center">
          <h1 className="text-2xl font-bold">Access Restricted</h1>
          <p className="mt-3 text-gray-600">
            You do not have administrator permission.
          </p>
        </div>
      </main>
    );
  }

  const { data: articles, error } = await supabase
    .from("articles")
    .select(
      "id, title, excerpt, category, is_premium, price, status, created_at, author_id"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return <main className="p-8">Unable to load articles.</main>;
  }

  const allArticles = articles ?? [];

  const pendingCount = allArticles.filter(
    (a) => a.status === "submitted"
  ).length;

  const publishedCount = allArticles.filter(
    (a) => a.status === "published"
  ).length;

  const authorIds = [
    ...new Set(allArticles.map((a) => a.author_id)),
  ];

  const { data: authors } = authorIds.length
    ? await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", authorIds)
    : { data: [] };

  const authorMap = new Map(
    (authors ?? []).map((a) => [a.id, a.display_name])
  );

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#1c1b19]">
      <header className="border-b border-gray-200 bg-white px-6 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-gray-500">
              THE DAILY EDIT
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Welcome, {profile.display_name || "Administrator"}
            </p>
          </div>

          <span className="rounded-full bg-black px-4 py-2 text-sm text-white">
            Administrator
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Articles" value={allArticles.length} />
          <StatCard title="Pending Review" value={pendingCount} />
          <StatCard title="Published" value={publishedCount} />
          <StatCard
            title="Drafts"
            value={allArticles.filter((a) => a.status === "draft").length}
          />
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Article Management</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review articles submitted by writers.
          </p>

          <div className="mt-6 space-y-4">
            {allArticles.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-6 text-center text-gray-500">
                No articles found.
              </p>
            ) : (
              allArticles.map((article) => (
                <article
                  key={article.id}
                  className="rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {article.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        By {authorMap.get(article.author_id) || "Writer"}
                        {" · "}
                        {article.category}
                      </p>
                    </div>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
                      {article.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {article.excerpt}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>
                        {article.is_premium
                          ? `Premium · ₹${article.price}`
                          : "Free Article"}
                      </span>
                      <span>
                        {new Date(article.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>

                    <Link
                      href={`/admin/articles/${article.id}`}
                      className="rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
                    >
                      {article.status === "submitted"
                        ? "Review Article"
                        : "View Article"}
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
    </div>
  );
}
