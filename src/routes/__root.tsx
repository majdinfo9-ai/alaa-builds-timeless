import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import cairoArabic from "../assets/fonts/cairo-arabic-variable.woff2?url";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ClosedDoor } from "@/components/ClosedDoor";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ViewerHost } from "@/components/ViewerHost";
import { SITE_URL } from "@/lib/company";

/**
 * Runs before the first paint. `motion` turns the scroll scenes on, `seen` shows the logo
 * already built, `lazy` holds back the layout of later sections on a first visit. If the app never starts, the page falls back to its complete still version.
 */
const BOOT = `(function(w,d){var c=d.documentElement.classList;try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('motion');w.__motionTimer=setTimeout(function(){c.remove('motion','lazy')},12000)}if(sessionStorage.getItem('door')||location.hash||location.pathname!=='/')c.add('seen');else c.add('lazy')}catch(e){}})(window,document)`;

/** Without JavaScript nothing can draw the canvases, so their space closes up and the bar is solid. */
const NO_SCRIPT =
  ".head,.head[data-ground]{color:#fff;background:#232153}.head button,.band,.insta canvas,.crafts canvas{display:none!important}.stages ol{padding-bottom:4rem!important}.stages .stage{min-height:0!important}.ending-door{height:auto!important;min-height:0!important;padding-bottom:4rem}";

function NotFoundComponent() {
  return <ClosedDoor title="الصفحة غير موجودة" text="الصفحة التي تبحث عنها لم تعد متاحة." />;
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <ClosedDoor
      title="تعذّر تحميل الصفحة"
      text="حدث خطأ غير متوقع. يمكنك المحاولة مجدداً."
      onRetry={() => {
        router.invalidate();
        reset();
      }}
    />
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "شركة آلاء البناء — مقاولات · هندسة · تصميم" },
      {
        name: "description",
        content:
          "شركة آلاء البناء: خمسة عشر عاماً من تنفيذ مشاريع البناء الفاخرة في المملكة العربية السعودية — مقاولات عامة، أعمال خرسانية، وخشبيات وديكور.",
      },
      { name: "author", content: "Alaa Al-Binaa" },
      { name: "theme-color", content: "#232153" },
      { property: "og:site_name", content: "آلاء البناء" },
      { property: "og:locale", content: "ar_SA" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "شركة آلاء البناء — نبني المستقبل بأيادٍ خبيرة" },
      {
        property: "og:description",
        content: "مقاولات عامة · هندسة · تصميم. أكثر من 1000 مشروع منفَّذ منذ 2010.",
      },
      { property: "og:image", content: `${SITE_URL}/og/home.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        href: cairoArabic,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <HeadContent />
        <noscript dangerouslySetInnerHTML={{ __html: `<style>${NO_SCRIPT}</style>` }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    // The app is alive, so the still fallback is no longer needed.
    clearTimeout(window.__motionTimer);
    // First visit: lay out the rest of the page one section at a time, in idle moments.
    const root = document.documentElement;
    if (!root.classList.contains("lazy")) return;
    const rest = [...document.querySelectorAll<HTMLElement>("main > :not(#hero), footer")];
    const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 60));
    const next = () => {
      const el = rest.shift();
      if (!el) {
        root.classList.remove("lazy");
        dispatchEvent(new Event("resize"));
        return;
      }
      el.style.contentVisibility = "visible";
      void el.offsetHeight;
      idle(next);
    };
    idle(next);
  }, []);

  // The /links page (opened from the QR code) is a standalone card without the site header/footer.
  if (pathname === "/links" || pathname === "/links/") {
    return (
      <QueryClientProvider client={queryClient}>
        <Outlet />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <a href="#main" className="skip">
        انتقل إلى المحتوى
      </a>
      <SmoothScroll />
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ViewerHost />
    </QueryClientProvider>
  );
}
