
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "THE DAILY EDIT | News, Ideas & Knowledge",
    template: "%s | THE DAILY EDIT",
  },
  description:
    "Read the latest news, useful ideas and stories across technology, business, education, science and the world.",
  applicationName: "THE DAILY EDIT",
  keywords: ["news", "technology", "business", "education", "science", "world news"],
  verification: {
    google: "vOFFv6zYOunraGxaGTt3Kod42ETn6zpeSuImEKnd_iU",
  },
  openGraph: {
    title: "THE DAILY EDIT",
    description: "News · Ideas · Knowledge",
    type: "website",
  },
  robots: { index: true, follow: true },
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
