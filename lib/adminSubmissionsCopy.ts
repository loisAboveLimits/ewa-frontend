import type { Localized } from "@/lib/i18n/config";

/** Webforms listed in the Admin Dashboard (ewa_content_api: GET /api/admin/submissions/{webform}). */
export const SUBMISSION_WEBFORMS = { companyNeeds: "ewa_company_needs", contact: "ewa_contact_us" } as const;
export type SubmissionWebform = (typeof SUBMISSION_WEBFORMS)[keyof typeof SUBMISSION_WEBFORMS];

/** Texts of the Admin Dashboard's "Company needs" and "Contact messages" tabs, English and Arabic. */
export const submissionsCopy: Localized<{
  tabs: { companyNeeds: string; messages: string };
  companyNeeds: { title: string; intro: string; searchPlaceholder: string; empty: string; emptyText: string; openForm: string };
  messages: { title: string; intro: string; searchPlaceholder: string; empty: string; emptyText: string; openForm: string };
  results: string;
  received: string;
  language: string;
  languages: Record<string, string>;
  showDetails: string;
  fields: Record<string, string>;
  trainees: string;
  traineesWord: string;
  cohorts: string;
  men: string;
  women: string;
  total: string;
  specializations: string;
  reply: string;
  call: string;
  editInDrupal: string;
}> = {
  en: {
    tabs: { companyNeeds: "Company needs", messages: "Contact messages" },
    companyNeeds: {
      title: "Company needs",
      intro: "Requests sent by companies and sponsors from the Company Needs form: the specializations and number of trainees they need.",
      searchPlaceholder: "Search company, contact, e-mail, city…",
      empty: "No requests yet",
      emptyText: "Requests sent from the Company Needs form will show here.",
      openForm: "Open the form",
    },
    messages: {
      title: "Contact messages",
      intro: "Messages sent from the Contact us form.",
      searchPlaceholder: "Search name, e-mail, mobile, message…",
      empty: "No messages yet",
      emptyText: "Messages sent from the Contact us form will show here.",
      openForm: "Open the contact page",
    },
    results: "{count} found",
    received: "Received",
    language: "Language",
    languages: { en: "English", ar: "Arabic" },
    showDetails: "Show details",
    fields: {
      company_name: "Company", sector: "Sector", cr_number: "Commercial registration", city: "City / work location",
      contact_name: "Contact name", job_title: "Job title", email: "E-mail", mobile: "Mobile",
      start_date: "Preferred start date", notes: "Notes",
      sponsorship: "Subject", first_name: "First name", last_name: "Last name", telephone_mobile: "Mobile", comments: "Message",
    },
    trainees: "{count} trainees",
    traineesWord: "trainees",
    cohorts: "{count} cohorts",
    men: "Men",
    women: "Women",
    total: "Total",
    specializations: "Specializations",
    reply: "Reply by e-mail",
    call: "Call",
    editInDrupal: "Open in Drupal",
  },
  ar: {
    tabs: { companyNeeds: "احتياج الشركات", messages: "رسائل التواصل" },
    companyNeeds: {
      title: "احتياج الشركات",
      intro: "الطلبات المرسلة من الشركات والرعاة عبر نموذج احتياج الشركات: التخصصات وعدد المتدربين المطلوبين.",
      searchPlaceholder: "ابحث بالشركة أو المسؤول أو البريد أو المدينة…",
      empty: "لا توجد طلبات بعد",
      emptyText: "ستظهر هنا الطلبات المرسلة من نموذج احتياج الشركات.",
      openForm: "فتح النموذج",
    },
    messages: {
      title: "رسائل التواصل",
      intro: "الرسائل المرسلة من نموذج تواصل معنا.",
      searchPlaceholder: "ابحث بالاسم أو البريد أو الجوال أو الرسالة…",
      empty: "لا توجد رسائل بعد",
      emptyText: "ستظهر هنا الرسائل المرسلة من نموذج تواصل معنا.",
      openForm: "فتح صفحة التواصل",
    },
    results: "{count} نتيجة",
    received: "تاريخ الاستلام",
    language: "اللغة",
    languages: { en: "الإنجليزية", ar: "العربية" },
    showDetails: "عرض التفاصيل",
    fields: {
      company_name: "الشركة", sector: "القطاع", cr_number: "السجل التجاري", city: "المدينة / مقر العمل",
      contact_name: "اسم المسؤول", job_title: "المسمى الوظيفي", email: "البريد الإلكتروني", mobile: "الجوال",
      start_date: "موعد البدء المفضّل", notes: "ملاحظات",
      sponsorship: "الموضوع", first_name: "الاسم الأول", last_name: "اسم العائلة", telephone_mobile: "الجوال", comments: "الرسالة",
    },
    trainees: "المتدربون: {count}",
    traineesWord: "متدرب",
    cohorts: "الدفعات: {count}",
    men: "ذكور",
    women: "إناث",
    total: "الإجمالي",
    specializations: "التخصصات",
    reply: "الرد بالبريد",
    call: "اتصال",
    editInDrupal: "فتح في دروبال",
  },
};
