import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CONTACT, HELLO, waLink } from "@/lib/company";
import { motionAllowed, onFrame } from "@/scene/engine";
import { Lockup, Mark } from "./Brand";
import { WhatsApp } from "./icons";

export const NAV = [
  { hash: "about", label: "من نحن" },
  { hash: "services", label: "خدماتنا" },
  { hash: "projects", label: "المشاريع" },
  { hash: "team", label: "الفريق" },
  { hash: "contact", label: "تواصل" },
];

export function Header() {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const home = path === "/";

  // The bar takes the colour of whatever ground it is standing on.
  useEffect(() => {
    let last = "";
    return onFrame(() => {
      const line = (bar.current?.offsetHeight ?? 64) / 2;
      let ground = "paper";
      for (const el of document.querySelectorAll<HTMLElement>("[data-ground]")) {
        // `data-still` grounds only exist as places of their own when nothing is pinned.
        if (el === bar.current || (el.dataset.still !== undefined && motionAllowed())) continue;
        // Parts of a section only matter while that section is behind the bar.
        const outer = el.parentElement?.closest<HTMLElement>("main > section");
        if (outer) {
          const o = outer.getBoundingClientRect();
          if (o.top > line || o.bottom < line) continue;
        }
        const r = el.getBoundingClientRect();
        // Raked sections take over once half of their edge has passed the bar.
        const rake = el.dataset.raked === undefined ? 0 : innerWidth * 0.05;
        if (r.top + rake <= line && r.bottom + rake > line)
          // `data-rest` grounds are clear at rest, solid once their title passes underneath.
          ground = el.dataset.rest !== undefined && r.top < -40 ? "paper" : el.dataset.ground!;
      }
      if (ground !== last && bar.current) bar.current.dataset.ground = last = ground;
      return false;
    });
  }, [path]);

  const show = () => {
    menu.current?.showModal();
    setOpen(true);
  };
  const hide = () => menu.current?.close();

  return (
    <header
      ref={bar}
      className={`head ${home ? "head-late" : ""}`}
      data-ground={home ? "clear-light" : "paper"}
      suppressHydrationWarning
    >
      <div className="wrap flex h-full items-center justify-between gap-6">
        <Link to="/" className="flex h-11 items-center" aria-label="آلاء البناء، الصفحة الرئيسية">
          <Lockup tag={false} className="h-9 w-auto md:h-10" />
        </Link>
        <nav className="hidden items-center gap-8 lg:flex" aria-label="التنقل الرئيسي">
          {NAV.map((n) => (
            <Link key={n.hash} to="/" hash={n.hash} className="py-2 text-base font-semibold">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 md:gap-3">
          <a
            href={waLink(CONTACT.phoneRaw, HELLO)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-2 px-2 text-base font-bold"
          >
            <WhatsApp />
            واتساب
          </a>
          <button
            type="button"
            onClick={show}
            aria-expanded={open}
            aria-haspopup="dialog"
            className="flex h-11 w-11 items-center justify-center lg:hidden"
          >
            <span className="sr-only">القائمة</span>
            <svg width="26" height="18" viewBox="0 0 26 18" stroke="currentColor" aria-hidden>
              <path d="M0 2h26M0 9h26M9 16h17" strokeWidth="2.5" />
            </svg>
          </button>
        </div>
      </div>
      <dialog ref={menu} className="menu" onClose={() => setOpen(false)} aria-label="القائمة">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between px-5">
            <Mark className="h-9 w-auto" />
            <button
              type="button"
              onClick={hide}
              className="flex min-h-11 items-center px-2 text-base font-bold"
            >
              إغلاق
            </button>
          </div>
          <nav className="flex flex-1 flex-col justify-center px-6" aria-label="القائمة">
            {[{ hash: "", label: "الرئيسية" }, ...NAV].map((n) => (
              <Link
                key={n.label}
                to="/"
                hash={n.hash || undefined}
                onClick={hide}
                className="py-1.5 text-[2.1rem] font-extrabold leading-normal"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="px-6 pb-8">
            <Link to="/" hash="contact" onClick={hide} className="btn btn-light w-full">
              ابدأ مشروعك
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
