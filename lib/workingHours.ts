import type { Localized } from "@/lib/i18n/config";

/** EWA working hours, shown in the footer and on the Contact page (one place to change them). */
export const workingHours: Localized<{ title: string; time: string; days: string }> = {
  en: { title: "Working Hours", time: "7:30 AM to 4:00 PM", days: "Sunday to Thursday" },
  ar: { title: "ساعات العمل", time: "من 7:30 صباحًا إلى 4:00 مساءً", days: "من الأحد إلى الخميس" },
};
