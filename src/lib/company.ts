// ============================================================
// COMPANY FACTS: the one place to edit contact details and numbers.
// Lines marked TO CONFIRM are waiting for the owner's answer.
// ============================================================
export const SITE_URL = "https://alaa-elbenaa.com";

export const COMPANY = {
  name: "آلاء البناء",
  tag: "للمقاولات العامة والنجارة",
  founded: "2010",
} as const;

export const CONTACT = {
  phone: "+966 53 380 6932",
  phoneRaw: "966533806932",
  phone2: "+966 50 525 9544",
  phoneRaw2: "966505259544",
  // TO CONFIRM: the old buttons used info@alaa-bg.com, the footer used this one.
  email: "M.satilah@hotmail.com",
  address: "الرياض — المملكة العربية السعودية",
  mapUrl: "https://maps.app.goo.gl/qM6dk8rG2ouVMT8w8?g_st=iw",
} as const;

// TO CONFIRM: are these numbers current?
export const NUMBERS = [
  { value: "١٥+", label: "عاماً من الخبرة", short: "عاماً" },
  { value: "١٬٠٠٠+", label: "مشروع", short: "مشروع" },
  { value: "٢٠٬٠٠٠+", label: "عميل", short: "عميل" },
] as const;

export const waLink = (number: string, text?: string) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const HELLO = "السلام عليكم، أرغب في بدء مشروع مع آلاء البناء.";
