import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { I18nProvider } from "@/lib/i18n";
import { TopProgressBar } from "@/components/layout/TopProgressBar";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAF5" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1F17" },
  ],
};

export const metadata: Metadata = {
  title: "AgroAI — Predict. Recommend. Guide. Grow.",
  description: "AI-Powered Smart Agriculture and Farm Management SaaS Platform. Grounded agronomy, crop disease diagnosis, FAO-56 water modeling, and verified government scheme directory.",
  verification: {
    google: "Pu2jIZMiihZ9mWjouggFiXvYLNIa2m-eaElfZV9GKdg",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
      { url: "/logo.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AgroAI",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
              var l=localStorage.getItem("agroai_lang");
              if(l==="en"||l==="ta"){document.documentElement.lang=l;}else{document.documentElement.lang="en";}
              var t=localStorage.getItem("agroai_theme");
              var a=localStorage.getItem("agroai_accent")||"forest";
              document.documentElement.setAttribute("data-accent", a);
              if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){
                document.documentElement.classList.add("dark");
                document.documentElement.setAttribute("data-theme","dark");
              }else{
                document.documentElement.classList.remove("dark");
                document.documentElement.setAttribute("data-theme","light");
              }
            }catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] font-sans antialiased selection:bg-[#16A34A]/25 selection:text-[#0B1F17] dark:selection:bg-[#D9F99D]/20 dark:selection:text-[#D9F99D]">
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <I18nProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
