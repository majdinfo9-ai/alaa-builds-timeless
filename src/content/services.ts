import type { PhotoKind } from "@/lib/photos";

export type ServiceSlug = "construction" | "concrete" | "woodworks";
export type Service = {
  slug: ServiceSlug;
  kind: PhotoKind;
  title: string;
  short: string;
};

export const SERVICES: Service[] = [
  {
    slug: "construction",
    kind: "construction",
    title: "مقاولات عامة",
    short: "تنفيذ مشاريع سكنية وتجارية وحكومية من الأساسات حتى التسليم النهائي.",
  },
  {
    slug: "concrete",
    kind: "concrete",
    title: "أعمال الخرسانة",
    short: "تسليح، صبّ، ومعالجة خرسانية بمواصفات هندسية دقيقة لكل عنصر إنشائي.",
  },
  {
    slug: "woodworks",
    kind: "wood",
    title: "الخشبيات والديكور",
    short: "خزائن، تشطيبات، ووحدات خشبية مصنّعة بحرفية عالية وتصميم مدروس.",
  },
];

export const STAGES = [
  { t: "دراسة", d: "نستمع، نزور الموقع، ونحلّل المتطلبات قبل أي خطوة." },
  { t: "تصميم", d: "نقترح حلولاً هندسية ومعمارية مدعومة بجداول واضحة." },
  { t: "تنفيذ", d: "فريق ميداني مؤهّل، رقابة يومية، ومواد مطابقة للمواصفات." },
  { t: "تسليم", d: "فحص شامل، وثائق كاملة، وضمان تشغيلي بعد التسليم." },
];

export const ORDINALS = ["١", "٢", "٣", "٤"];
