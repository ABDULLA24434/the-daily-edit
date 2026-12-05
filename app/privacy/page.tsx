import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function PrivacyPage() {
  return <main className="mx-auto max-w-3xl px-6 py-16"><Link href="/" className="text-sm text-red-700">← THE DAILY EDIT</Link><h1 className="mt-8 font-serif text-4xl font-bold">Privacy Policy</h1><p className="mt-6 leading-8 text-stone-600">This website may store your saved-story preferences and theme choice in your browser’s local storage. The site requests public RSS feeds to display headlines and summaries. When you open a story, you visit the publisher’s website, which is governed by that publisher’s privacy policy.</p><p className="mt-4 leading-8 text-stone-600">If advertising or analytics services are added, their cookies and data practices must be described here before they are enabled. Contact the site owner for privacy questions.</p><p className="mt-4 text-xs text-stone-500">Last updated: December 2026. Review and update this policy to match the services actually enabled on your deployed site.</p></main>;
}
