
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

type Story = {
  id: string;
  title: string;
  description: string;
  link: string;
  source: string;
  category: string;
  publishedAt: string;
  image?: string;
};

const categories = [
  "All",
  "India",
  "World",
  "Technology",
  "Business",
  "Science",
];

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (
          options: Record<string, unknown>,
          element: string
        ) => unknown;
      };
    };
  }
}

function LanguageTranslator() {
  useEffect(() => {
    window.googleTranslateElementInit = () => {
      if (
        window.google?.translate?.TranslateElement &&
        document.getElementById("google_translate_element")
      ) {
        const element = document.getElementById("google_translate_element");

        if (element && element.childElementCount === 0) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              autoDisplay: false,
              layout: 0,
            },
            "google_translate_element"
          );
        }
      }
    };

    if (document.getElementById("google-translate-script")) {
      if (window.google?.translate?.TranslateElement) {
        window.googleTranslateElementInit();
      }
      return;
    }

    const script = document.createElement("script");
    script.id = "google-translate-script";
    script.src =
      "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return <div id="google_translate_element" className="language-widget" />;
}

function formatDate(value: string) {
  if (!value) return "Recently published";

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

function NewsImage({
  story,
  featured = false,
}: {
  story: Story;
  featured?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  const imageSize = featured
    ? "aspect-[16/10] md:aspect-[5/4]"
    : "aspect-[16/10]";

  return (
    <div
      className={
        "group relative overflow-hidden bg-[#e8e2d8] " + imageSize
      }
    >
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#eee8dc] to-[#d7cabb]">
        <div className="text-center">
          <span className="font-serif text-6xl text-[#9a292d]/70">
            {story.category === "India"
              ? "I"
              : story.category === "World"
                ? "W"
                : story.category === "Technology"
                  ? "T"
                  : story.category === "Business"
                    ? "B"
                    : "S"}
          </span>

          <p className="mt-2 text-[9px] font-bold tracking-[0.3em] text-[#74675c]">
            THE DAILY EDIT
          </p>
        </div>
      </div>

      {story.image && !failed && (
        <img
          src={story.image}
          alt={story.title}
          loading={featured ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
    </div>
  );
}

export default function Home() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [dark, setDark] = useState(false);
  const [updatedAt, setUpdatedAt] = useState("");

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/news", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("News service unavailable");
      }

      const data: {
        stories?: Story[];
        updatedAt?: string;
      } = await response.json();

      setStories(data.stories ?? []);
      setUpdatedAt(data.updatedAt ?? "");

      if (!data.stories?.length) {
        setError(
          "News sources did not return stories. Please try again shortly."
        );
      }
    } catch {
      setError(
        "Unable to load live news. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();

    try {
      const savedItems = JSON.parse(
        localStorage.getItem("tde-saved") ?? "[]"
      );

      if (Array.isArray(savedItems)) {
        setSaved(
          savedItems.filter(
            (item): item is string => typeof item === "string"
          )
        );
      }

      setDark(localStorage.getItem("tde-theme") === "dark");
    } catch {
      // Browser storage unavailable.
    }
  }, [loadNews]);

  const toggleSaved = (id: string) => {
    setSaved((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];

      try {
        localStorage.setItem("tde-saved", JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }

      return next;
    });
  };

  const toggleTheme = () => {
    setDark((current) => {
      const next = !current;

      try {
        localStorage.setItem("tde-theme", next ? "dark" : "light");
      } catch {
        // Ignore storage errors.
      }

      return next;
    });
  };

  const visibleStories = useMemo(
    () =>
      stories.filter((story) => {
        const matchesCategory =
          category === "All" ||
          story.category.toLowerCase() === category.toLowerCase();

        const searchText =
          `${story.title} ${story.description} ${story.source}`.toLowerCase();

        const matchesQuery = searchText.includes(query.trim().toLowerCase());

        const matchesSaved = !showSaved || saved.includes(story.id);

        return matchesCategory && matchesQuery && matchesSaved;
      }),
    [stories, category, query, showSaved, saved]
  );

  const featured = visibleStories[0];
  const secondaryStories = visibleStories.slice(1, 4);
  const remainingStories = visibleStories.slice(4);

  // AUTO SCROLL TO NEWS RESULTS
  const scrollToStories = useCallback(() => {
    window.requestAnimationFrame(() => {
      const section = document.getElementById("top-stories");
      const stickyBar = document.getElementById("latest");

      if (!section) return;

      const stickyHeight =
        stickyBar?.getBoundingClientRect().height ?? 0;

      const sectionTop =
        window.scrollY +
        section.getBoundingClientRect().top -
        stickyHeight -
        16;

      window.scrollTo({
        top: Math.max(0, sectionTop),
        behavior: "smooth",
      });
    });
  }, []);

  // SEARCH SUBMIT AUTO SCROLL
  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    scrollToStories();
  };

  const pageTheme = dark
    ? "bg-[#171715] text-[#eee9df]"
    : "bg-[#f6f3ed] text-[#211f1b]";

  const muted = dark ? "text-stone-400" : "text-stone-500";
  const line = dark ? "border-white/15" : "border-black/15";

  const card = dark
    ? "border-white/10 bg-[#22211e]"
    : "border-[#ded8cd] bg-white";

  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <main className={`min-h-screen transition-colors duration-300 ${pageTheme}`}>
      {/* TOP EDITION BAR */}
      <div className="bg-[#211f1c] px-4 py-2 text-center text-[9px] font-semibold tracking-[0.25em] text-[#e9e0d2]">
        INDEPENDENT READING · GLOBAL PERSPECTIVES · INFORMED MINDS
      </div>

      {/* TOP CONTROL BAR */}
      <section
        id="latest"
        className={`sticky top-0 z-40 border-b shadow-sm ${line} ${
          dark ? "bg-[#201f1c]" : "bg-[#f6f3ed]"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 py-3 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[9px] font-black tracking-[0.15em] text-[#9b292e]">
                LANGUAGE
              </span>

              <LanguageTranslator />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className={`border px-3 py-2.5 text-[9px] font-bold tracking-wide transition hover:border-[#9b292e] ${line}`}
              >
                {dark ? "☀ LIGHT MODE" : "☾ DARK MODE"}
              </button>

              <button
                type="button"
                onClick={() => setShowSaved((value) => !value)}
                className={`border px-3 py-2.5 text-[9px] font-bold tracking-wide transition ${
                  showSaved
                    ? "border-[#92292d] bg-[#92292d] text-white"
                    : `${line} hover:border-[#9b292e]`
                }`}
              >
                {showSaved ? "♥ SHOW ALL" : `♡ SAVED (${saved.length})`}
              </button>

              <button
                type="button"
                onClick={() => void loadNews()}
                disabled={loading}
                className="bg-[#92292d] px-4 py-2.5 text-[9px] font-bold tracking-wide text-white transition hover:bg-[#711c20] disabled:opacity-60"
              >
                ↻ {loading ? "LOADING..." : "REFRESH NEWS"}
              </button>
            </div>
          </div>

          {/* SEARCH BAR */}
          <form className="mt-3" onSubmit={handleSearchSubmit}>
            <input
              type="search"
              aria-label="Search news, topics and headlines"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="⌕  Search news, topics and headlines..."
              className={`w-full border px-4 py-3 text-sm outline-none transition focus:border-[#9b292e] ${
                dark
                  ? "border-white/15 bg-[#171715] text-white placeholder:text-stone-500"
                  : "border-[#ded8cd] bg-white text-stone-900"
              }`}
            />
          </form>

          {/* CATEGORY NAVIGATION */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[9px] font-black tracking-[0.15em] text-[#9b292e]">
              EXPLORE
            </span>

            {categories.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => {
                  setCategory(item);
                  scrollToStories();
                }}
                className={`border px-4 py-2 text-[9px] font-bold tracking-[0.12em] transition ${
                  category === item
                    ? "border-[#92292d] bg-[#92292d] text-white"
                    : `${line} hover:border-[#92292d] hover:text-[#9b292e]`
                }`}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MASTHEAD */}
      <header className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div
          className={`flex flex-col items-center justify-between gap-4 border-b py-4 text-[10px] md:flex-row ${line}`}
        >
          <span className={muted}>{today}</span>

          <span className="font-bold tracking-[0.24em] text-[#92292d]">
            THE WORLD, IN FOCUS
          </span>

          <span className={muted}>A DAILY JOURNAL OF IDEAS</span>
        </div>

        <div className="relative flex flex-col items-center justify-center py-7 text-center md:py-9">
          <div className="flex items-center justify-center gap-3">
            <img
              src="/daily-edit-mark.svg"
              alt="The Daily Edit logo"
              width="58"
              height="58"
              className="h-12 w-12 md:h-14 md:w-14"
            />

            <div>
              <h1 className="font-serif text-[36px] font-black leading-none tracking-[-0.065em] sm:text-5xl md:text-6xl">
                THE DAILY EDIT<span className="text-[#9b292e]">.</span>
              </h1>

              <p
                className={`mt-2 text-[8px] font-semibold tracking-[0.38em] md:text-[10px] ${muted}`}
              >
                NEWS · IDEAS · KNOWLEDGE
              </p>
            </div>
          </div>

          <p className={`mt-4 font-serif text-sm italic md:text-base ${muted}`}>
            A clearer view of the world.
          </p>
        </div>

        {/* NAVIGATION */}
        <nav
          className={`flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-y py-4 text-[10px] font-bold tracking-[0.17em] md:gap-x-10 ${line}`}
        >
          <a href="#latest" className="transition hover:text-[#9b292e]">
            LATEST
          </a>

          <a href="#top-stories" className="transition hover:text-[#9b292e]">
            TOP STORIES
          </a>

          <a href="/articles" className="transition hover:text-[#9b292e]">
            ARTICLES
          </a>

          <a href="#about" className="transition hover:text-[#9b292e]">
            ABOUT
          </a>

          <a href="#sources" className="transition hover:text-[#9b292e]">
            SOURCES
          </a>
        </nav>

        {/* NEWSROOM BAR */}
        <div className="mt-5 flex flex-col gap-2 border-b-2 border-[#9b292e] pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-[#92292d] px-3 py-2 text-[9px] font-black tracking-[0.16em] text-white">
              THE NEWSROOM
            </span>

            <span className={`text-xs ${muted}`}>
              Independent journalism. Informed perspectives.
            </span>
          </div>

          <span className={`text-[10px] ${muted}`}>
            {updatedAt
              ? `Updated ${formatDate(updatedAt)}`
              : "Live news edition"}
          </span>
        </div>
      </header>

      {/* HERO / EDITORIAL INTRO */}
      <section className="mx-auto max-w-[1440px] px-5 py-9 md:px-10 md:py-14">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_0.8fr] md:gap-16">
          <div>
            <p className="mb-4 text-[10px] font-black tracking-[0.28em] text-[#9b292e]">
              READ WIDELY. THINK CLEARLY.
            </p>

            <h2 className="max-w-3xl font-serif text-4xl font-bold leading-[1.12] tracking-[-0.04em] sm:text-5xl md:text-6xl">
              A world of ideas,
              <span className="block italic text-[#9b292e]">
                delivered every day.
              </span>
            </h2>

            <div className="my-6 h-[2px] w-20 bg-[#9b292e]" />

            <p className={`max-w-xl text-sm leading-8 md:text-base ${muted}`}>
              A thoughtful window into India and the world. Explore reporting
              and perspectives across technology, business, science and more —
              all in one place.
            </p>

            <a
              href="#top-stories"
              className="mt-7 inline-flex items-center gap-3 bg-[#92292d] px-6 py-4 text-[10px] font-bold tracking-[0.18em] text-white transition hover:bg-[#711c20]"
            >
              EXPLORE THE LATEST <span>↗</span>
            </a>
          </div>

          <div
            className={`relative overflow-hidden border p-8 md:p-12 ${line} ${
              dark ? "bg-[#22211e]" : "bg-[#ece6dc]"
            }`}
          >
            <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full border border-[#9b292e]/20" />
            <div className="absolute -bottom-20 -left-12 h-56 w-56 rounded-full border border-[#9b292e]/20" />

            <div className="relative text-center">
              <img
                src="/daily-edit-mark.svg"
                alt="The Daily Edit"
                width="92"
                height="92"
                className="mx-auto h-20 w-20"
              />

              <p className="mt-6 font-serif text-3xl font-bold">
                Knowledge is power.
              </p>

              <p
                className={`mt-3 text-[9px] font-semibold tracking-[0.28em] ${muted}`}
              >
                YOUR DAILY READING ROOM
              </p>

              <div className="mx-auto mt-6 h-px w-16 bg-[#9b292e]" />

              <p className={`mt-5 font-serif text-sm italic ${muted}`}>
                Stay curious. Stay informed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NEWS CONTENT */}
      <section
        id="top-stories"
        className="mx-auto max-w-[1440px] scroll-mt-48 px-5 py-12 md:px-10 md:py-16"
      >
        <div className="mb-8 flex items-center gap-4">
          <div>
            <p className="text-[9px] font-black tracking-[0.3em] text-[#9b292e]">
              THE DAILY BRIEFING
            </p>

            <h2 className="mt-2 font-serif text-4xl font-bold tracking-tight md:text-5xl">
              Latest stories<span className="text-[#9b292e]">.</span>
            </h2>
          </div>

          <div
            className={`h-px flex-1 ${
              dark ? "bg-white/20" : "bg-black/20"
            }`}
          />

          <span className={`text-[9px] ${muted}`}>
            {visibleStories.length} STORIES
          </span>
        </div>

        {loading && (
          <div className={`border p-12 text-center text-sm ${line}`}>
            <p className="font-serif text-2xl">
              Gathering the latest edition...
            </p>

            <p className={`mt-3 ${muted}`}>
              Loading stories from news sources.
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="border border-amber-600/40 bg-amber-50 p-6 text-sm text-amber-950">
            {error}

            <button
              type="button"
              onClick={() => void loadNews()}
              className="ml-2 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && visibleStories.length === 0 && (
          <div className={`border p-12 text-center ${line}`}>
            <p className="font-serif text-2xl">No stories found.</p>

            <p className={`mt-3 text-sm ${muted}`}>
              Try another keyword, category or saved stories filter.
            </p>
          </div>
        )}

        {/* LEAD STORY */}
        {featured && !loading && (
          <article className={`mb-10 grid overflow-hidden border ${card}`}>
            <div className="grid md:grid-cols-[1.15fr_0.85fr]">
              <NewsImage story={featured} featured />

              <div className="flex flex-col justify-center p-6 md:p-10">
                <div className="flex flex-wrap items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#9b292e]">
                  <span>EDITOR&apos;S PICK</span>
                  <span>/</span>
                  <span>{featured.category.toUpperCase()}</span>
                </div>

                <h3 className="mt-5 font-serif text-3xl font-bold leading-[1.15] tracking-[-0.025em] md:text-4xl">
                  {featured.title}
                </h3>

                <p className={`mt-5 text-sm leading-7 ${muted}`}>
                  {featured.description ||
                    "Open the original report to read the complete story."}
                </p>

                <div
                  className={`mt-6 flex flex-wrap items-center gap-3 border-t pt-5 text-[10px] ${line}`}
                >
                  <span className="font-bold">{featured.source}</span>
                  <span className={muted}>·</span>
                  <span className={muted}>
                    {formatDate(featured.publishedAt)}
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <a
                    href={featured.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex bg-[#92292d] px-5 py-3 text-[10px] font-bold tracking-[0.15em] text-white transition hover:bg-[#711c20]"
                  >
                    READ FULL STORY ↗
                  </a>

                  <button
                    type="button"
                    onClick={() => toggleSaved(featured.id)}
                    className="text-sm font-semibold"
                  >
                    {saved.includes(featured.id) ? "♥ Saved" : "♡ Save"}
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* SECONDARY TOP STORIES */}
        {secondaryStories.length > 0 && !loading && (
          <div className="mb-12">
            <div className="mb-6 flex items-center gap-4">
              <h3 className="font-serif text-xl font-bold">
                More headlines
              </h3>

              <div
                className={`h-px flex-1 ${
                  dark ? "bg-white/20" : "bg-black/20"
                }`}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {secondaryStories.map((story, index) => (
                <article key={story.id} className="min-w-0">
                  <NewsImage story={story} />

                  <div className="flex items-center gap-2 pt-4 text-[9px] font-black tracking-[0.18em] text-[#9b292e]">
                    <span>0{index + 2}</span>
                    <span>/</span>
                    <span>{story.category.toUpperCase()}</span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-bold leading-snug">
                    {story.title}
                  </h3>

                  <p className={`mt-3 line-clamp-3 text-xs leading-6 ${muted}`}>
                    {story.description ||
                      "Read the original publisher's report for more details."}
                  </p>

                  <div
                    className={`mt-4 flex items-center justify-between border-t pt-3 text-[10px] ${line}`}
                  >
                    <span className="font-bold">{story.source}</span>

                    <button
                      type="button"
                      onClick={() => toggleSaved(story.id)}
                      aria-label="Save story"
                      className="text-lg"
                    >
                      {saved.includes(story.id) ? "♥" : "♡"}
                    </button>
                  </div>

                  <a
                    href={story.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-[10px] font-bold tracking-[0.15em] text-[#9b292e] underline underline-offset-4"
                  >
                    READ STORY ↗
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ALL OTHER STORIES */}
        {remainingStories.length > 0 && !loading && (
          <div>
            <div className="mb-6 flex items-center gap-4">
              <h3 className="font-serif text-2xl font-bold">
                Latest reporting
              </h3>

              <div
                className={`h-px flex-1 ${
                  dark ? "bg-white/20" : "bg-black/20"
                }`}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {remainingStories.map((story) => (
                <article
                  key={story.id}
                  className={`flex min-w-0 flex-col border transition duration-300 hover:-translate-y-1 hover:shadow-xl ${card}`}
                >
                  <NewsImage story={story} />

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[9px] font-black tracking-[0.2em] text-[#9b292e]">
                      {story.category.toUpperCase()}
                    </p>

                    <h3 className="mt-3 font-serif text-xl font-bold leading-snug">
                      {story.title}
                    </h3>

                    <p className={`mt-3 line-clamp-3 text-xs leading-6 ${muted}`}>
                      {story.description ||
                        "Open the original report to read the complete story."}
                    </p>

                    <div
                      className={`mt-auto flex flex-wrap items-center gap-2 border-t pt-4 text-[10px] ${line}`}
                    >
                      <span className="font-bold">{story.source}</span>
                      <span className={muted}>·</span>
                      <span className={muted}>
                        {formatDate(story.publishedAt)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <a
                        href={story.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-bold tracking-[0.15em] text-[#9b292e] underline underline-offset-4"
                      >
                        READ STORY ↗
                      </a>

                      <button
                        type="button"
                        onClick={() => toggleSaved(story.id)}
                        aria-label="Save story"
                        className="text-lg"
                      >
                        {saved.includes(story.id) ? "♥" : "♡"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className={`border-y px-5 py-16 text-center ${line} ${
          dark ? "bg-[#201f1c]" : "bg-[#eeeae2]"
        }`}
      >
        <div className="mx-auto max-w-3xl">
          <p className="text-[9px] font-black tracking-[0.3em] text-[#9b292e]">
            ABOUT THE DAILY EDIT
          </p>

          <h2 className="mt-5 font-serif text-3xl font-bold md:text-4xl">
            Journalism. Perspective. Knowledge.
          </h2>

          <div className="mx-auto my-6 h-[2px] w-16 bg-[#9b292e]" />

          <p className={`text-sm leading-8 ${muted}`}>
            THE DAILY EDIT brings headlines and reporting from established
            publishers into one easy-to-read destination. We link to original
            publishers so readers can explore complete articles and support
            their journalism.
          </p>
        </div>
      </section>

      {/* SOURCES */}
      <section
        id="sources"
        className="mx-auto max-w-4xl px-5 py-14 text-center"
      >
        <p className="text-[9px] font-black tracking-[0.3em] text-[#9b292e]">
          OUR NEWS SOURCES
        </p>

        <h2 className="mt-4 font-serif text-3xl font-bold">
          Read beyond the headlines.
        </h2>

        <p className={`mx-auto mt-5 max-w-2xl text-sm leading-8 ${muted}`}>
          Headlines are collected from public RSS feeds. Full reporting remains
          on the publisher&apos;s website. Availability depends on each
          publisher&apos;s feed and regional access.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {[
            "THE HINDU",
            "THE INDIAN EXPRESS",
            "BBC NEWS",
            "THE GUARDIAN",
          ].map((source) => (
            <span
              key={source}
              className={`border px-4 py-3 text-[9px] font-bold tracking-[0.13em] ${line}`}
            >
              {source}
            </span>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#211f1c] px-5 py-12 text-center text-white">
        <div className="flex items-center justify-center gap-3">
          <img
            src="/daily-edit-mark.svg"
            alt="The Daily Edit logo"
            width="48"
            height="48"
            className="h-11 w-11"
          />

          <h2 className="font-serif text-2xl font-black tracking-tight">
            THE DAILY EDIT<span className="text-[#d34b50]">.</span>
          </h2>
        </div>

        <p className="mt-3 text-[9px] tracking-[0.3em] text-stone-400">
          NEWS · IDEAS · KNOWLEDGE
        </p>

        <div className="mx-auto my-7 h-px max-w-xs bg-white/20" />

        <div className="flex flex-wrap justify-center gap-6 text-[10px] text-stone-300">
          <a href="/about" className="hover:text-white">
            About
          </a>

          <a href="/privacy" className="hover:text-white">
            Privacy Policy
          </a>

          <a href="/terms" className="hover:text-white">
            Terms
          </a>

          <a href="/contact" className="hover:text-white">
            Contact
          </a>
        </div>

        <p className="mt-8 text-[9px] text-stone-500">
          © {new Date().getFullYear()} THE DAILY EDIT. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
