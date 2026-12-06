
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact THE DAILY EDIT for questions, feedback and enquiries.",
};

export default function ContactPage() {
  const email = "demahomhalludba143@gmail.com";

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm text-red-700">
        ← THE DAILY EDIT
      </Link>

      <h1 className="mt-8 font-serif text-4xl font-bold">
        Contact Us
      </h1>

      <p className="mt-6 leading-8 text-stone-600">
        We value your feedback and suggestions. If you have any questions,
        corrections, business enquiries or suggestions about THE DAILY EDIT,
        please feel free to contact us.
      </p>

      <section className="mt-8 rounded-xl border border-stone-200 p-6">
        <h2 className="font-serif text-2xl font-semibold">
          Get in Touch
        </h2>

        <p className="mt-4 text-stone-600">
          Email us at:
        </p>

        <a
          href={`mailto:${email}`}
          className="mt-2 inline-block break-all font-medium text-red-700 underline"
        >
          {email}
        </a>

        <p className="mt-5 text-sm leading-7 text-stone-500">
          We appreciate your interest in THE DAILY EDIT and will do our best
          to respond to your enquiries.
        </p>
      </section>
    </main>
  );
}
