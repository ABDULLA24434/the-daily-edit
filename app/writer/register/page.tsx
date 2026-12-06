
"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function WriterRegisterPage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const { error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/writer/dashboard`,
        },
      });

      if (signupError) {
        throw signupError;
      }

      setMessage(
        "Registration successful! Please check your email and click the confirmation link to activate your account."
      );

      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f7f4] px-5 py-16 text-[#1c1b19]">
      <div className="mx-auto max-w-md">
        <a href="/" className="text-sm font-semibold tracking-widest">
          THE DAILY EDIT
        </a>

        <div className="mt-10 rounded-2xl border border-black/10 bg-white p-7 shadow-sm">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#9a7650]">
            THE NEWSROOM
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Become a Writer
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            Join THE DAILY EDIT and share your stories, ideas and knowledge
            with readers.
          </p>

          <form onSubmit={handleRegister} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                autoComplete="name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
              />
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

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1c1b19] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Writer Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-gray-500">
            By registering, you agree to our website Terms and Privacy Policy.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} THE DAILY EDIT. All rights reserved.
        </p>
      </div>
    </main>
  );
}
