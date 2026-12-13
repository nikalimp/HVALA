import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css"; // шрифт локально: заменить на шрифт бренда из specs/03-design.md
import "./globals.css";
import { site } from "@/content/site";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CookieBanner } from "@/components/cookie-banner";
import { OverlayHost } from "@/components/os/overlay-host";
import { JsonLd } from "@/components/json-ld";
import { BootScreen, bootScript } from "@/components/boot-screen";
import { graph, orgSchema, personSchema, websiteSchema } from "@/lib/schema";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: site.locale, siteName: site.name, title: site.title, description: site.description, url: site.url, images: ["/og.png"] },
  robots: { index: true, follow: true },
  verification: { yandex: "d8792716dc86723e", google: "O5SaZE9QeRH9VwbxBev-waGBPtrG12zlcuV3Y_m5L5w" },
};

// Команды Метрики сразу попадают в очередь. Сетевой скрипт загружается после первого кадра.
const metrikaScript = (id: number) => `
  (function () {
    const ym = window.ym = window.ym || function () {
      (ym.a = ym.a || []).push(arguments);
    };
    ym.l = Date.now();
    ym(${id}, "init", {
      ssr: true, webvisor: true, clickmap: true, referrer: document.referrer,
      url: location.href, accurateTrackBounce: true, trackLinks: true
    });
    const src = "https://mc.yandex.ru/metrika/tag.js?id=${id}";
    function load() {
      if (Array.from(document.scripts).some((script) => script.src === src)) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      document.head.appendChild(script);
    }
    function afterLoad() {
      if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 1500 });
      else setTimeout(load, 0);
    }
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    window.addEventListener("pointerdown", load, { once: true, passive: true });
    window.addEventListener("keydown", load, { once: true });
  })();
`;

const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.lang} suppressHydrationWarning>
      <head>
        {site.darkTheme && <script dangerouslySetInnerHTML={{ __html: themeScript }} />}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {site.metrikaId > 0 && <script dangerouslySetInnerHTML={{ __html: metrikaScript(site.metrikaId) }} />}
        <JsonLd data={graph(websiteSchema, orgSchema, personSchema)} />
      </head>
      <body className="flex min-h-screen flex-col">
        <BootScreen />
        {site.metrikaId > 0 && (
          <noscript><div><img src={`https://mc.yandex.ru/watch/${site.metrikaId}`} style={{ position: "absolute", left: "-9999px" }} alt="" /></div></noscript>
        )}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2">К содержанию</a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <CookieBanner />
        <OverlayHost />
      </body>
    </html>
  );
}
