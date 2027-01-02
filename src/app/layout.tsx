import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./premium-marketing.css";
import { DM_Sans, Newsreader } from "next/font/google";

// The public editorial palette consumes these variables; app screens retain their fonts.
const marketingBody = DM_Sans({ subsets: ["latin", "latin-ext"], variable: "--kd-body-type", display: "swap", preload: false });
const marketingDisplay = Newsreader({ subsets: ["latin", "latin-ext"], variable: "--kd-display-type", style: ["normal", "italic"], display: "swap", preload: false });
import { ExamFilterProvider } from "@/lib/exam-filter-context";
import { SITE_URL } from "@/lib/site";
import { PwaRegister } from "@/components/PwaRegister";
import { NavigationProgress } from "@/components/NavigationProgress";
import { SiteMeasurement } from "@/components/SiteMeasurement";
import { GA_MEASUREMENT_ID } from "@/lib/site-analytics";
import { Suspense } from "react";

export const metadata: Metadata = {
  // Göreli canonical/og adresleri bu adrese göre tam adrese çevrilir
  metadataBase: new URL(SITE_URL),
  title: "Koç Defterim | YKS ve LGS Öğrenci Koçluğu",
  description: "Koç Defterim (KoçDefterim): YKS ve LGS öğrencileri için eğitim koçluğu, haftalık çalışma takibi, deneme analizi ve veli bilgilendirmesi.",
  applicationName: "KoçDefterim",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Koç Defterim",
  },
  manifest: "/manifest.json?v=2",
  icons: {
    icon: "/icon.png?v=2",
    apple: "/apple-icon.png?v=2",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KoçDefterim",
  },
};

export const viewport: Viewport = {
  themeColor: "#1B4A8A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/apple-icon.png?v=2" />
        <link rel="icon" href="/icon.png?v=2" type="image/png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="KoçDefterim" />
        {/* Koyu tema tercihi sayfa çizilmeden uygulanır (src/components/ThemeToggle.tsx) */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('kd:theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}" }} />
      </head>
      <body className={`min-h-full flex flex-col bg-gray-50 ${marketingBody.variable} ${marketingDisplay.variable}`}>
        <PwaRegister />
        <Suspense>
          <NavigationProgress />
        </Suspense>
        <ExamFilterProvider>
          {children}
        </ExamFilterProvider>
        {GA_MEASUREMENT_ID && <Suspense><SiteMeasurement /></Suspense>}
      </body>
    </html>
  );
}
