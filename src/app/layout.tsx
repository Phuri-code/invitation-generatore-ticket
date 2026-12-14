import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/noto-sans-khmer/400.css";
import "@fontsource/noto-sans-khmer/500.css";
import "@fontsource/noto-sans-khmer/600.css";
import "@fontsource/noto-serif-khmer/400.css";
import "@fontsource/noto-serif-khmer/500.css";
import "@fontsource/noto-serif-khmer/600.css";
import "@fontsource/battambang/400.css";
import "@fontsource/battambang/700.css";
import "@fontsource/koulen/400.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Khmer Vows — Cambodian Wedding Invitations, Beautifully Made",
    template: "%s · Khmer Vows",
  },
  description:
    "Create a breathtaking Cambodian wedding invitation in minutes. Royal Khmer design, photo galleries, music, RSVP and shareable links — no coding required.",
  keywords: [
    "Khmer wedding invitation",
    "Cambodian wedding",
    "digital invitation",
    "អញ្ជើញមង្គលការ",
    "wedding website",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Khmer Vows",
    title: "Khmer Vows — Cambodian Wedding Invitations",
    description:
      "Royal Khmer design, photo galleries, music and RSVP. Build a digital wedding invitation your guests will remember.",
    images: [{ url: "/images/demo/og-default.jpg", width: 1200, height: 630, alt: "Khmer wedding" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Khmer Vows — Cambodian Wedding Invitations",
    description: "A premium digital wedding invitation builder inspired by Khmer tradition.",
    images: ["/images/demo/og-default.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf7ef",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream text-ink">{children}</body>
    </html>
  );
}
