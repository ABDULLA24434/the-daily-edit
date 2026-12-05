import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "About" };
export default function AboutPage() {
  return <main className="mx-auto max-w-3xl px-6 py-16"><Link href="/" className="text-sm text-red-700">← THE DAILY EDIT</Link><h1 className="mt-8 font-serif text-4xl font-bold">About THE DAILY EDIT</h1><p className="mt-6 leading-8 text-stone-600">THE DAILY EDIT is a news discovery and reading website designed to bring public headlines from established publishers into one simple destination. We aim to help readers explore India, world news, technology, business and science.</p><p className="mt-4 leading-8 text-stone-600">We link readers to original publishers for complete reporting. We do not claim ownership of third-party articles.</p></main>;
}
