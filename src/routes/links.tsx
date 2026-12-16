import { createFileRoute } from "@tanstack/react-router";
import { SOCIAL } from "@/lib/social";

const NAVY = "#232153";

const LINKS: { label: string; href: string; primary?: boolean; internal?: boolean }[] = [
  { label: "Profile", href: "/", internal: true },
  { label: "Instagram", href: SOCIAL.instagram },
  { label: "LinkedIn", href: SOCIAL.linkedin },
  { label: "TikTok", href: SOCIAL.tiktok },
  { label: "WhatsApp", href: SOCIAL.whatsapp, primary: true },
];

export const Route = createFileRoute("/links")({
  head: () => ({
    meta: [
      { title: "ALAA AL BINA — آلاء البناء | Links" },
      {
        name: "description",
        content: "آلاء البناء للمقاولات العامة والنجارة — Website · Instagram · LinkedIn · TikTok · WhatsApp",
      },
      { name: "theme-color", content: NAVY },
      { property: "og:title", content: "ALAA AL BINA — آلاء البناء" },
      { property: "og:description", content: "General Contracting & Carpentry" },
      { property: "og:url", content: "https://alaa-elbenaa.com/links" },
      { property: "og:image", content: "https://alaa-elbenaa.com/icon-512.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&display=swap",
      },
    ],
  }),
  component: LinksPage,
});

function LinksPage() {
  return (
    <div
      dir="ltr"
      lang="en"
      className="min-h-[100svh] bg-white"
      style={{ fontFamily: '"Cairo", "Alexandria", system-ui, sans-serif', color: NAVY }}
    >
      <div className="mx-auto flex min-h-[100svh] max-w-[480px] flex-col">
        {/* Navy band with the large icon, and the round badge overlapping it */}
        <header className="relative">
          <div
            className="relative h-[150px] overflow-hidden sm:h-[170px]"
            style={{ backgroundColor: NAVY }}
          >
            <img
              src="/brand/logo-icon.svg"
              alt=""
              aria-hidden="true"
              className="absolute left-1/2 top-[8px] h-[148px] -translate-x-1/2 sm:h-[168px]"
              style={{ filter: "brightness(0) invert(0.92)" }}
            />
          </div>
          <div
            className="absolute left-1/2 top-[85px] flex h-[136px] w-[136px] -translate-x-1/2 items-center justify-center rounded-full sm:top-[95px] sm:h-[150px] sm:w-[150px]"
            style={{ backgroundColor: NAVY }}
          >
            <img
              src="/brand/logo-full-white.webp"
              alt="آلاء البناء للمقاولات العامة والنجارة"
              width={532}
              height={641}
              className="h-auto w-[62%]"
            />
          </div>
        </header>

        <main className="flex flex-1 flex-col px-6 pb-10 pt-[100px] sm:pt-[110px]">
          <div className="text-center">
            <h1 className="text-[1.9rem] font-extrabold leading-none tracking-[0.01em] sm:text-[2.1rem]">
              ALAA AL BINA
            </h1>
            <p className="mt-2 text-[0.95rem] font-bold">General Contracting &amp; Carpentry</p>
          </div>

          <nav className="mt-12 flex flex-col gap-3.5 px-1" aria-label="Social links">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                {...(l.internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className={
                  "flex h-[54px] items-center justify-center rounded-[14px] border-2 text-[1.05rem] font-bold transition-[transform,background-color,color] duration-200 active:scale-[0.98] " +
                  (l.primary
                    ? "border-[#232153] bg-[#232153] text-white hover:bg-[#2e2b6b]"
                    : "border-[#232153] bg-white text-[#232153] hover:bg-[#232153] hover:text-white")
                }
              >
                {l.label}
              </a>
            ))}
          </nav>

          <a
            href="/"
            className="mx-auto mt-auto pt-10 text-[0.85rem] font-semibold tracking-wide opacity-60 transition-opacity hover:opacity-100"
          >
            alaa-elbenaa.com
          </a>
        </main>
      </div>
    </div>
  );
}
