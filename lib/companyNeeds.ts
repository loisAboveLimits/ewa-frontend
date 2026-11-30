import type { Locale } from "@/lib/i18n/config";

/**
 * Company Needs (/sponsors): companies and sponsors ask for trainees in the academy's
 * specializations. Saved in Drupal as submissions of the webform "ewa_company_needs".
 * Keep the keys in step with the backend (ewa_content_api/src/CompanyNeeds.php).
 */

/** Trainees are counted in cohorts of 15 (15, 30, 45…), for men and for women. */
export const COHORT = 15;

export const SPECIALIZATIONS: { key: string; en: string; ar: string; trackEn: string; trackAr: string }[] = [
  { key: "desalination", en: "Desalination Plant Operation & Maintenance", ar: "تشغيل وصيانة محطات التحلية", trackEn: "Water track", trackAr: "مسار المياه" },
  { key: "electrical", en: "Industrial Electricity", ar: "الكهرباء الصناعية", trackEn: "Electrical track", trackAr: "مسار الكهرباء" },
  { key: "mechanical", en: "Industrial Mechanics", ar: "الميكانيكا الصناعية", trackEn: "Maintenance track", trackAr: "مسار الصيانة" },
  { key: "instrumentation", en: "Instrumentation & Control", ar: "الأجهزة الدقيقة والتحكم", trackEn: "Automation track", trackAr: "مسار الأتمتة" },
  { key: "solar", en: "Solar Energy Systems", ar: "أنظمة الطاقة الشمسية", trackEn: "Renewable energy track", trackAr: "مسار الطاقة المتجددة" },
  { key: "safety", en: "Occupational Health & Safety", ar: "السلامة والصحة المهنية", trackEn: "Safety track", trackAr: "مسار السلامة" },
];

export const SECTORS: { key: string; en: string; ar: string }[] = [
  { key: "energy", en: "Energy & Utilities", ar: "الطاقة والمرافق" },
  { key: "water", en: "Water & Desalination", ar: "المياه والتحلية" },
  { key: "oil_gas", en: "Oil, Gas & Petrochemicals", ar: "النفط والغاز والبتروكيماويات" },
  { key: "industry", en: "Manufacturing & Industry", ar: "الصناعة والتصنيع" },
  { key: "construction", en: "Construction & Contracting", ar: "الإنشاءات والمقاولات" },
  { key: "government", en: "Government & Semi-government", ar: "القطاع الحكومي وشبه الحكومي" },
  { key: "other", en: "Other", ar: "أخرى" },
];

export const specializationName = (key: string, locale: Locale) => {
  const s = SPECIALIZATIONS.find((x) => x.key === key);
  return s ? (locale === "ar" ? s.ar : s.en) : key;
};

export const COMPANY_NEEDS_PATH = "/sponsors";
