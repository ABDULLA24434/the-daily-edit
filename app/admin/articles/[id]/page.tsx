
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Article = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image: string | null;
  is_premium: boolean;
  price: number;
  status: string;
  created_at: string;
  author_id: string;
};

export default function AdminArticleReview() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const id = params.id as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [author, setAuthor] = useState("Writer");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [authorized, setAuthorized] = useState(false);

  const loadArticle = useCallback(async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/writer/register");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      setMessage("You do not have administrator permission.");
      setLoading(false);
      return;
    }

    setAuthorized(true);

    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      setMessage("Unable to load this article.");
      setLoading(false);
      return;
    }

    setArticle(data as Article);

    const { data: writer } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", data.author_id)
      .single();

    setAuthor(writer?.display_name || "Writer");
    setLoading(false);
  }, [id, router, supabase]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  async function updateStatus(
    status: "approved" | "rejected" | "published"
  ) {
    if (!article || saving) return;

    if (status === "published" && article.status !== "approved") {
      setMessage("Only approved articles can be published.");
      return;
    }

    const action =
      status === "approved"
        ? "approve"
        : status === "rejected"
          ? "reject"
          : "publish";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this article?`
    );

    if (!confirmed) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("articles")
      .update({ status })
      .eq("id", article.id);

    if (error) {
      setMessage(`Unable to update article: ${error.message}`);
      setSaving(false);
      return;
    }

    setArticle({ ...article, status });

    setMessage(
      status === "approved"
        ? "Article approved successfully!"
        : status === "rejected"
          ? "Article rejected successfully."
          : "Article published successfully!"
    );

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f7f4] p-8">
        Loading article...
      </main>
    );
  }

  if (!authorized || !article) {
    return (
      <main className="min-h-screen bg-[#f8f7f4] p-8">
        <div className="mx-auto max-w-2xl rounded-xl bg-white p-8">
          <p>{message || "Article not found."}</p>
          <button
            onClick={() => router.push("/admin")}
            className="mt-5 rounded-lg bg-black px-5 py-3 text-white"
          >
            Back to Admin Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#1c1b19]">
      <header className="border-b border-gray-200 bg-white px-6 py-6">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold tracking-widest text-gray-500">
            THE DAILY EDIT
          </p>
          <h1 className="mt-2 text-3xl font-bold">Article Review</h1>
          <button
            onClick={() => router.push("/admin")}
            className="mt-3 text-sm underline"
          >
            ← Back to Admin Dashboard
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-4xl space-y-6 px-6 py-8">
        {message && (
          <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm">
            {message}
          </div>
        )}

        <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
              {article.status}
            </span>

            <span className="text-sm text-gray-500">
              {article.is_premium
                ? `Premium · ₹${article.price}`
                : "Free Article"}
            </span>
          </div>

          <h2 className="mt-6 text-3xl font-bold">
            {article.title}
          </h2>

          <div className="mt-3 text-sm text-gray-500">
            By {author} · {article.category}
          </div>

          <p className="mt-6 border-l-4 border-gray-300 pl-4 text-lg leading-8 text-gray-600">
            {article.excerpt}
          </p>

          {article.cover_image && (
            <img
              src={article.cover_image}
              alt={article.title}
              className="mt-6 max-h-96 w-full rounded-xl object-cover"
            />
          )}

          <div className="mt-8 border-t border-gray-200 pt-6">
            <h3 className="mb-4 text-xl font-bold">Full Article</h3>
            <div className="whitespace-pre-wrap text-base leading-8 text-gray-700">
              {article.content}
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <p className="text-sm text-gray-500">
              Submitted:{" "}
              {new Date(article.created_at).toLocaleDateString("en-IN")}
            </p>
          </div>
        </article>

        {article.status === "submitted" && (
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h3 className="text-lg font-bold">Review Decision</h3>
            <p className="mt-2 text-sm text-gray-500">
              Read the article carefully before making a decision.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => updateStatus("approved")}
                disabled={saving}
                className="rounded-lg bg-black px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Please wait..." : "Approve Article"}
              </button>

              <button
                onClick={() => updateStatus("rejected")}
                disabled={saving}
                className="rounded-lg border border-red-300 px-6 py-3 font-semibold text-red-700 disabled:opacity-50"
              >
                {saving ? "Please wait..." : "Reject Article"}
              </button>
            </div>
          </section>
        )}

        {article.status === "approved" && (
          <section className="rounded-2xl border border-green-200 bg-green-50 p-6 text-green-800">
            <h3 className="text-lg font-bold">Article Approved</h3>
            <p className="mt-2 text-sm">
              This article has passed admin review and is ready to publish.
            </p>

            <button
              onClick={() => updateStatus("published")}
              disabled={saving}
              className="mt-5 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Publishing..." : "Publish Article"}
            </button>
          </section>
        )}

        {article.status === "published" && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-green-800">
            <h3 className="font-bold">Article Published Successfully!</h3>
            <p className="mt-2 text-sm">
              The article status is now published.
            </p>
          </div>
        )}

        {article.status === "rejected" && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
            This article has been rejected.
          </div>
        )}
      </section>
    </main>
  );
}
