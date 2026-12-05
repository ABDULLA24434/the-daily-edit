import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms of Use" };
export default function TermsPage() {
  return <main className="mx-auto max-w-3xl px-6 py-16"><Link href="/" className="text-sm text-red-700">← THE DAILY EDIT</Link><h1 className="mt-8 font-serif text-4xl font-bold">Terms of Use</h1><p className="mt-6 leading-8 text-stone-600">THE DAILY EDIT displays headlines and short excerpts from public RSS feeds for discovery and convenience. Article content, reporting, photographs and trademarks belong to their respective publishers. Follow the source link to read the full article and review the publisher’s terms.</p><p className="mt-4 leading-8 text-stone-600">News availability, accuracy, feed access and translation are provided without guarantee. This website is an independent reading interface and is not affiliated with the publishers listed.</p><p className="mt-4 text-xs text-stone-500">Last updated: December 2026. Have these terms reviewed for your business and jurisdiction before launch.</p></main>;
}
