
"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function NewArticlePage() {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Technology");
  const [coverImage, setCoverImage] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [price, setPrice] = useState("49");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function saveArticle(status: "draft" | "submitted") {
    setError("");
    setMessage("");

    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      setError("Please fill in the title, summary and article content.");
      return;
    }

    const articlePrice = isPremium ? Number(price) : 0;

    if (isPremium && (!Number.isFinite(articlePrice) || articlePrice <= 0)) {
      setError("Please enter a valid premium article price.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in before writing an article.");
      }

      const slugBase = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const slug = `${slugBase || "article"}-${Date.now()}`;

      const { data: article, error: insertError } = await supabase
        .from("articles")
        .insert({
          author_id: user.id,
          title: title.trim(),
          slug,
          excerpt: excerpt.trim(),
          content: content.trim(),
          category,
          cover_image: coverImage.trim() || null,
          is_premium: isPremium,
          price: articlePrice,
          status,
        })
        .select("id")
        .single();

      if (insertError) {
        throw insertError;
      }

      if (status === "draft") {
        setMessage("Article saved as draft successfully!");
        setTitle("");
        setExcerpt("");
        setContent("");
        setCoverImage("");
        setIsPremium(false);
        return;
      }

      // Send an email notification to the editor after submission.
      let emailNotice = "";

      try {
        const emailResponse = await fetch("/api/notify-editor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            articleId: article.id,
          }),
        });

        if (!emailResponse.ok) {
          const emailResult = await emailResponse.json().catch(() => null);
          emailNotice =
            emailResult?.error ||
            "Email notification could not be sent. Please check the email settings.";
        }
      } catch {
        emailNotice = "Email notification could not be sent. Please check the email settings.";
      }

      setMessage(
        emailNotice
          ? "Article submitted successfully! It is awaiting editorial review. However, the email notification failed: " + emailNotice
          : "Article submitted successfully! It is awaiting editorial review. The editor has been notified by email."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your article. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#1c1b19]">
      <div className="mx-auto max-w-3xl">
        <a href="/writer/dashboard" className="text-sm underline">
          ← Back to Dashboard
        </a>

        <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[#9a7650]">
          THE DAILY EDIT NEWSROOM
        </p>

        <h1 className="mt-3 text-3xl font-bold">Write an Article</h1>

        <p className="mt-2 text-sm text-gray-600">
          Share your knowledge, ideas and stories with our readers.
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-black/10 bg-white p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Article Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your article title"
              className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Short Summary
            </label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Write a short description of your article"
              rows={3}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none"
            >
              <option>Technology</option>
              <option>India</option>
              <option>World</option>
              <option>Business</option>
              <option>Science</option>
              <option>Education</option>
              <option>Health</option>
              <option>Entertainment</option>
              <option>Opinion</option>
              <option>Lifestyle</option>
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
              className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Article Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your complete article here..."
              rows={14}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm leading-7 outline-none focus:border-black"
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
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-black"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Readers will need to purchase this article after it is
                  published.
                </p>
              </div>
            )}

            {!isPremium && (
              <p className="mt-3 text-xs text-gray-500">
                This article will be free for readers.
              </p>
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
              disabled={loading}
              onClick={() => saveArticle("draft")}
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              Save Draft
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => saveArticle("submitted")}
              className="rounded-lg bg-[#1c1b19] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit for Review"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
