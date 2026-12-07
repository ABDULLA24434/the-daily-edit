
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://the-daily-edit-chi.vercel.app"),

  title: {
    default: "THE DAILY EDIT | News, Ideas & Knowledge",
    template: "%s | THE DAILY EDIT",
  },

  description:
    "Discover news, original articles, ideas and insights across technology, business, education, science and world affairs with THE DAILY EDIT.",

  applicationName: "THE DAILY EDIT",

  keywords: [
    "THE DAILY EDIT",
    "latest news",
    "world news",
    "India news",
    "technology news",
    "business news",
    "science",
    "education",
    "original articles",
    "news and knowledge",
  ],

  verification: {
    google: "vOFFv6zYOunraGxaGTt3Kod42ETn6zpeSuImEKnd_iU",
  },

  openGraph: {
    title: "THE DAILY EDIT | News, Ideas & Knowledge",
    description:
      "Discover news, original articles, ideas and insights from THE DAILY EDIT.",
    siteName: "THE DAILY EDIT",
    type: "website",
    locale: "en_IN",
  },

  twitter: {
    card: "summary",
    title: "THE DAILY EDIT | News, Ideas & Knowledge",
    description:
      "Discover news, original articles, ideas and insights from THE DAILY EDIT.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
