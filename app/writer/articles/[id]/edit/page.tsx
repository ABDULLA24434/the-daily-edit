
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const categories = [
  "India",
  "World",
  "Business",
  "Science",
  "Education",
  "Health",
  "Entertainment",
  "Opinion",
  "Lifestyle",
];

export default function EditArticlePage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id as string;

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("India");
  const [coverImage, setCoverImage] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [price, setPrice] = useState("49");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadArticle() {
      try {
        const supabase = createClient();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.replace("/writer/register");
          return;
        }

        const { data: article, error: fetchError } = await supabase
          .from("articles")
          .select("*")
          .eq("id", articleId)
          .eq("author_id", user.id)
          .single();

        if (fetchError) throw fetchError;

        if (!["draft", "submitted"].includes(article.status)) {
          throw new Error(
            "Only draft or submitted articles can be edited."
          );
        }

        setTitle(article.title || "");
        setExcerpt(article.excerpt || "");
        setContent(article.content || "");
        setCategory(article.category || "India");
        setCoverImage(article.cover_image || "");
        setIsPremium(article.is_premium || false);
        setPrice(String(article.price || 49));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this article."
        );
      } finally {
        setLoading(false);
      }
    }

    if (articleId) loadArticle();
  }, [articleId, router]);

  async function updateArticle(status: "draft" | "submitted") {
    setError("");
    setMessage("");

    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      setError("Please fill in the title, summary and article content.");
      return;
    }

    const articlePrice = isPremium ? Number(price) : 0;

    if (
      isPremium &&
      (!Number.isFinite(articlePrice) || articlePrice <= 0)
    ) {
      setError("Please enter a valid premium article price.");
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please log in again.");
      }

      const { data: article, error: fetchError } = await supabase
        .from("articles")
        .select("id, status")
        .eq("id", articleId)
        .eq("author_id", user.id)
        .single();

      if (fetchError) throw fetchError;

      if (!["draft", "submitted"].includes(article.status)) {
        throw new Error("This article can no longer be edited.");
      }

      const { error: updateError } = await supabase
        .from("articles")
        .update({
          title: title.trim(),
          excerpt: excerpt.trim(),
          content: content.trim(),
          category,
          cover_image: coverImage.trim() || null,
          is_premium: isPremium,
          price: articlePrice,
          status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", articleId)
        .eq("author_id", user.id);

      if (updateError) throw updateError;

      setMessage(
        status === "draft"
          ? "Article updated and saved as draft!"
          : "Article updated and submitted for review!"
      );

      if (status === "submitted") {
        setTimeout(() => {
          router.push("/writer/dashboard");
          router.refresh();
        }, 1200);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update the article."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f7f4] p-10 text-center">
        Loading article...
      </main>
    );
  }

  if (error && !title) {
    return (
      <main className="min-h-screen bg-[#f8f7f4] p-10">
        <p className="text-red-700">{error}</p>
        <button
          onClick={() => router.push("/writer/dashboard")}
          className="mt-4 underline"
        >
          Back to Dashboard
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#1c1b19]">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => router.push("/writer/dashboard")}
          className="text-sm underline"
        >
          ← Back to Dashboard
        </button>

        <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[#9a7650]">
          THE DAILY EDIT NEWSROOM
        </p>

        <h1 className="mt-3 text-3xl font-bold">Edit Article</h1>

        <div className="mt-8 space-y-6 rounded-2xl border border-black/10 bg-white p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Article Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Short Summary
            </label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Cover Image URL (Optional)
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full rounded-lg border border-gray-300 p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Article Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm leading-7"
            />
          </div>

          <div className="rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold">Article Monetization</h2>

            <label className="mt-4 flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={isPremium}
                onChange={(e) => setIsPremium(e.target.checked)}
                className="h-4 w-4"
              />
              Make this a Premium Article
            </label>

            {isPremium && (
              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium">
                  Article Price (INR ₹)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                />
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => updateArticle("draft")}
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => updateArticle("submitted")}
              className="rounded-lg bg-[#1c1b19] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Submit for Review"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
