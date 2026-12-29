import type { Metadata } from "next";
import { Inter, Nunito } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Arjun Shanmugam — Backend & Systems Software Engineer",
  description:
    "Portfolio of Arjun Shanmugam, Backend & Systems Software Engineer (B.Tech CSE, SRMIST Class of 2027). Systems-level software with deterministic safety gates, event-driven architecture, and empirical benchmarks.",
};

const FIT_SCRIPT = `(function () {
  var d = document.documentElement;
  function fit() {
    var w = innerWidth, h = innerHeight, mode, s, lh = 852;
    if (w >= 768 && w / h >= 1.05) { mode = "pad"; s = Math.min((w - 80) / 1238, (h - 56) / 878); }
    else if (w >= 600) { mode = "framed"; s = Math.min((w - 64) / 421, (h - 48) / 880); }
    else { mode = "phone"; s = w / 393; lh = h / s; }
    d.dataset.mode = mode;
    d.toggleAttribute("data-compact", mode === "phone" && lh < 760);
    d.style.setProperty("--s", String(s));
    d.style.setProperty("--lh", lh + "px");
  }
  fit();
  addEventListener("resize", fit);
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${nunito.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#000000" />
        <meta name="color-scheme" content="dark" />
        <script dangerouslySetInnerHTML={{ __html: FIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
