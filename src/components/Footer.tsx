import { Link } from "@tanstack/react-router";
import { SERVICES } from "@/content/services";
import { COMPANY, CONTACT, HELLO, waLink } from "@/lib/company";
import { SOCIAL } from "@/lib/social";
import { Lockup } from "./Brand";
import { FilmButton } from "./FilmButton";

const link = "inline-flex min-h-11 items-center underline-offset-[.45em] hover:underline";

export function Footer() {
  return (
    <footer data-ground="indigo" className="bg-indigo text-white">
      <div className="wrap pb-10 pt-20 md:pt-28">
        <Lockup className="mx-auto w-full max-w-[44rem]" />
        <div className="mt-20 grid gap-12 md:mt-28 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[1.6rem] font-extrabold leading-relaxed md:text-[2.1rem]">
              نبني علاقات <span className="thin">قبل أن نبني منشآت.</span>
            </p>
            <p className="mt-3 max-w-md text-mist">
              فريقنا جاهز لدراسة مشروعك واقتراح الحلول الأنسب هندسياً وتنفيذياً.
            </p>
            <FilmButton className="mt-6 inline-flex min-h-11 items-center gap-3 font-bold underline-offset-[.45em] hover:underline" />
          </div>
          <div className="md:col-span-4">
            <h2 className="font-extrabold">تواصل</h2>
            <ul className="mt-2">
              {[
                [CONTACT.phone, CONTACT.phoneRaw],
                [CONTACT.phone2, CONTACT.phoneRaw2],
              ].map(([label, raw]) => (
                <li key={raw} className="flex flex-wrap items-center gap-x-5">
                  <a href={`tel:+${raw}`} dir="ltr" className={`${link} font-semibold`}>
                    {label}
                  </a>
                  <a
                    href={waLink(raw, HELLO)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${link} text-mist`}
                    aria-label={`واتساب على الرقم ${label}`}
                  >
                    واتساب
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${CONTACT.email}`} dir="ltr" className={link}>
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-x-5">
                <address className="not-italic">{CONTACT.address}</address>
                <a
                  href={CONTACT.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${link} text-mist`}
                >
                  الموقع على خرائط Google
                </a>
              </li>
            </ul>
          </div>
          <nav className="grid grid-cols-2 gap-6 md:col-span-3" aria-label="روابط الموقع">
            <ul>
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link to="/services/$slug" params={{ slug: s.slug }} className={link}>
                    {s.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/projects" className={link}>
                  كل المشاريع
                </Link>
              </li>
            </ul>
            <ul>
              <li>
                <a
                  href={SOCIAL.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  إنستجرام
                </a>
              </li>
              <li>
                <a href={SOCIAL.tiktok} target="_blank" rel="noopener noreferrer" className={link}>
                  تيك توك
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  لينكدإن
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <p className="mt-16 text-[0.9375rem] text-mist">
          © {new Date().getFullYear()} شركة {COMPANY.name}. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
