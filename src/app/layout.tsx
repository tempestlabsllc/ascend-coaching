import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/config/site";
import Header from "@/components/Header";
import LiveEffects from "@/components/LiveEffects";
import PageBackground from "@/components/PageBackground";
import Logo from "@/components/Logo";
import DiscountPopup from "@/components/DiscountPopup";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.tagline,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.tagline,
    url: site.url,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Ascend Coaching" }],
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.tagline, images: ["/og.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <PageBackground />
        <LiveEffects />
        <Header />
        <main>{children}</main>
        <DiscountPopup />
        <footer className="mt-24 border-t border-black/10 py-10 text-center text-sm text-black/60">
          <div className="mb-4 flex justify-center"><Logo /></div>
          <p>© {new Date().getFullYear()} {site.name} · <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>
             · <a className="underline" href="/check-in">Client Check-In</a>
             · <a className="underline" href="/manage">Change or Cancel Plan</a></p>
          <p className="mt-3">
            <a className="underline" href={site.instagram} target="_blank" rel="noopener">Instagram</a>
            {" · "}<a className="underline" href={site.tiktok} target="_blank" rel="noopener">TikTok</a>
            {" · "}<a className="underline" href="/privacy">Privacy</a>
            {" · "}<a className="underline" href="/terms">Terms &amp; Health Waiver</a>
            {" · "}<a className="underline" href="/refunds">Refunds &amp; Cancellations</a>
          </p>
          <p className="mt-2 max-w-xl mx-auto px-4">Information on this site is for educational purposes and is not medical advice. Consult a qualified professional before starting any program.</p>
        </footer>
      </body>
    </html>
  );
}
