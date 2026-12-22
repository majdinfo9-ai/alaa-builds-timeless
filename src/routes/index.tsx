import { createFileRoute } from "@tanstack/react-router";
import w12 from "@/assets/scene/w12.webp";
import { COMPANY, CONTACT, SITE_URL } from "@/lib/company";
import { SOCIAL } from "@/lib/social";
import { SERVICES } from "@/content/services";
import { About } from "@/sections/About";
import { Crafts } from "@/sections/Crafts";
import { Ending } from "@/sections/Ending";
import { Instagram } from "@/sections/Instagram";
import { Materials } from "@/sections/Materials";
import { Opening } from "@/sections/Opening";
import { People } from "@/sections/People";
import { Stages } from "@/sections/Stages";
import { Work } from "@/sections/Work";

// Only facts that already appear on the site.
const COMPANY_DATA = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  "@id": `${SITE_URL}/#company`,
  name: COMPANY.name,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icon-512.png`,
  image: `${SITE_URL}/og/home.jpg`,
  foundingDate: COMPANY.founded,
  telephone: [`+${CONTACT.phoneRaw}`, `+${CONTACT.phoneRaw2}`],
  email: CONTACT.email,
  address: { "@type": "PostalAddress", addressLocality: "الرياض", addressCountry: "SA" },
  hasMap: CONTACT.mapUrl,
  areaServed: { "@type": "Country", name: "المملكة العربية السعودية" },
  sameAs: [SOCIAL.instagram, SOCIAL.tiktok, SOCIAL.linkedin],
  makesOffer: SERVICES.map((s) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: s.title,
      description: s.short,
      url: `${SITE_URL}/services/${s.slug}`,
    },
  })),
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ property: "og:url", content: `${SITE_URL}/` }],
    links: [
      { rel: "canonical", href: `${SITE_URL}/` },
      { rel: "preload", as: "image", href: w12, fetchPriority: "high" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(COMPANY_DATA) }],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Opening />
      <About />
      <Crafts />
      <Materials />
      <Work />
      <Stages />
      <People />
      <Instagram />
      <Ending />
    </>
  );
}
