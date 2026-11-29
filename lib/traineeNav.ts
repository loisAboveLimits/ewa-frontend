import type { Localized } from "@/lib/i18n/config";

/* Trainee area (signed-in only — see PROTECTED_PATHS in lib/authCookies.ts) */

export type TraineeNavKey = "dashboard" | "apply" | "classes" | "teachers" | "schedule" | "profile";

export const traineeNav: { key: TraineeNavKey; href: string }[] = [
  { key: "dashboard", href: "/portals/dashboard" },
  { key: "apply", href: "/portals/dashboard/apply" },
  { key: "classes", href: "/portals/dashboard/classes" },
  { key: "schedule", href: "/portals/dashboard/schedule" },
  { key: "profile", href: "/portals/dashboard/profile" },
];

export const traineeCopy: Localized<{
  welcome: (name: string) => string;
  menu: string;
  signOut: string;
  nav: Record<TraineeNavKey, string>;
}> = {
  en: {
    welcome: (name) => `Welcome, ${name}!`,
    menu: "Trainee menu",
    signOut: "Sign out",
    nav: { dashboard: "Dashboard", apply: "Apply for a course", classes: "My Courses", teachers: "Teachers", schedule: "Schedule", profile: "My Profile" },
  },
  ar: {
    welcome: (name) => `مرحبًا، ${name}!`,
    menu: "قائمة المتدرب",
    signOut: "تسجيل الخروج",
    nav: { dashboard: "لوحة التحكم", apply: "التقديم على برنامج", classes: "برامجي", teachers: "المدربون", schedule: "الجدول", profile: "ملفي الشخصي" },
  },
};
