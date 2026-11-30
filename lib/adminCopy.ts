import type { ApplicationStatus } from "@/lib/auth";
import type { Localized } from "@/lib/i18n/config";

/** Texts of the Admin Dashboard (/portals/admin), English and Arabic. */
export const adminCopy: Localized<{
  title: string;
  subtitle: string;
  tabs: { trainees: string; manual: string; apis: string; drupal: string };
  forbiddenTitle: string;
  forbiddenText: string;
  forbiddenCta: string;
  unavailable: string;
  status: Record<ApplicationStatus, string>;
  statusShort: Record<ApplicationStatus, string>;
  counts: { all: string; under_review: string; accepted: string; rejected: string; applications: string };
  filters: { all: string };
  search: string;
  searchPlaceholder: string;
  clear: string;
  results: string;
  noResults: string;
  noResultsText: string;
  columns: { trainee: string; registered: string; account: string; applications: string; actions: string };
  incomplete: string;
  blocked: string;
  noApplications: string;
  view: string;
  previous: string;
  next: string;
  pageOf: string;
  // detail
  back: string;
  accountStatus: string;
  accountStatusHelp: string;
  applicationsTitle: string;
  applicationStatus: string;
  confirmBy: string;
  seatConfirmed: string;
  seatNotConfirmed: string;
  submitted: string;
  save: string;
  saving: string;
  saved: string;
  failed: string;
  forbidden: string;
  editInDrupal: string;
  contact: string;
  email: string;
  mobile: string;
  nationalId: string;
  registered: string;
  lastLogin: string;
  never: string;
  registration: string;
  complete: string;
  notComplete: string;
  details: string;
  groups: { personal: string; academic: string; employment: string };
  yes: string;
  no: string;
  notFound: string;
}> = {
  en: {
    title: "Admin Dashboard",
    subtitle: "Trainees, applications and the backend manual",
    tabs: { trainees: "Trainees", manual: "Backend manual", apis: "APIs", drupal: "Open Drupal admin" },
    forbiddenTitle: "This area is for administrators",
    forbiddenText: "You're signed in, but your account doesn't have administrator access. If you need it, please ask an EWA administrator.",
    forbiddenCta: "Go to my dashboard",
    unavailable: "The trainees can't be loaded right now. Please try again in a few minutes.",
    status: { under_review: "Under Review", accepted: "Approved", rejected: "Rejected" },
    statusShort: { under_review: "Review", accepted: "Approved", rejected: "Rejected" },
    counts: { all: "All trainees", under_review: "Under review", accepted: "Approved", rejected: "Rejected", applications: "Applications to review" },
    filters: { all: "All" },
    search: "Search",
    searchPlaceholder: "Name, e-mail, mobile or National ID",
    clear: "Clear",
    results: "{count} trainees",
    noResults: "No trainees found",
    noResultsText: "Try another search or status.",
    columns: { trainee: "Trainee", registered: "Registered", account: "Account status", applications: "Applied courses", actions: "Details" },
    incomplete: "Registration not completed",
    blocked: "Blocked in Drupal",
    noApplications: "No applications yet",
    view: "View",
    previous: "Previous",
    next: "Next",
    pageOf: "Page {page} of {pages}",
    back: "All trainees",
    accountStatus: "Account status",
    accountStatusHelp: "Approved trainees can use their dashboard. Under Review and Rejected trainees only see a status message.",
    applicationsTitle: "Applied courses",
    applicationStatus: "Status",
    confirmBy: "Confirm seat by",
    seatConfirmed: "Seat confirmed by the trainee",
    seatNotConfirmed: "Seat not confirmed yet",
    submitted: "Applied {date}",
    save: "Save",
    saving: "Saving…",
    saved: "Saved",
    failed: "Couldn't save. Please try again.",
    forbidden: "Only administrators can change this.",
    editInDrupal: "Edit in Drupal",
    contact: "Contact",
    email: "E-mail",
    mobile: "Mobile",
    nationalId: "National ID / Iqama",
    registered: "Registered",
    lastLogin: "Last sign-in",
    never: "Never",
    registration: "Registration",
    complete: "Completed",
    notComplete: "Not completed",
    details: "Registration details",
    groups: { personal: "Personal information", academic: "Academic information", employment: "Employment & eligibility" },
    yes: "Yes",
    no: "No",
    notFound: "This trainee couldn't be found.",
  },
  ar: {
    title: "لوحة تحكم المشرف",
    subtitle: "المتدربون والطلبات ودليل استخدام لوحة الإدارة",
    tabs: { trainees: "المتدربون", manual: "دليل لوحة الإدارة", apis: "واجهات API", drupal: "فتح لوحة إدارة دروبال" },
    forbiddenTitle: "هذه الصفحة مخصصة للمشرفين",
    forbiddenText: "أنت مسجّل الدخول، لكن حسابك لا يملك صلاحية المشرف. إذا كنت تحتاجها، يرجى التواصل مع أحد مشرفي الأكاديمية.",
    forbiddenCta: "الذهاب إلى لوحتي",
    unavailable: "تعذّر تحميل المتدربين الآن. يرجى المحاولة مرة أخرى بعد دقائق.",
    status: { under_review: "قيد المراجعة", accepted: "مقبول", rejected: "مرفوض" },
    statusShort: { under_review: "مراجعة", accepted: "مقبول", rejected: "مرفوض" },
    counts: { all: "جميع المتدربين", under_review: "قيد المراجعة", accepted: "مقبول", rejected: "مرفوض", applications: "طلبات بانتظار المراجعة" },
    filters: { all: "الكل" },
    search: "بحث",
    searchPlaceholder: "الاسم أو البريد أو الجوال أو رقم الهوية",
    clear: "مسح",
    results: "{count} متدرب",
    noResults: "لا يوجد متدربون",
    noResultsText: "جرّب بحثًا أو حالة أخرى.",
    columns: { trainee: "المتدرب", registered: "تاريخ التسجيل", account: "حالة الحساب", applications: "البرامج المتقدَّم إليها", actions: "التفاصيل" },
    incomplete: "لم يُكمل التسجيل",
    blocked: "محظور في دروبال",
    noApplications: "لا توجد طلبات بعد",
    view: "عرض",
    previous: "السابق",
    next: "التالي",
    pageOf: "صفحة {page} من {pages}",
    back: "جميع المتدربين",
    accountStatus: "حالة الحساب",
    accountStatusHelp: "المتدرب المقبول يستطيع استخدام لوحته. أما قيد المراجعة والمرفوض فيرى رسالة الحالة فقط.",
    applicationsTitle: "البرامج المتقدَّم إليها",
    applicationStatus: "الحالة",
    confirmBy: "تأكيد المقعد قبل",
    seatConfirmed: "أكّد المتدرب مقعده",
    seatNotConfirmed: "لم يؤكد المقعد بعد",
    submitted: "تاريخ التقديم {date}",
    save: "حفظ",
    saving: "جارٍ الحفظ…",
    saved: "تم الحفظ",
    failed: "تعذّر الحفظ. يرجى المحاولة مرة أخرى.",
    forbidden: "يمكن للمشرفين فقط تغيير ذلك.",
    editInDrupal: "تعديل في دروبال",
    contact: "التواصل",
    email: "البريد الإلكتروني",
    mobile: "الجوال",
    nationalId: "رقم الهوية / الإقامة",
    registered: "تاريخ التسجيل",
    lastLogin: "آخر تسجيل دخول",
    never: "لم يسجّل الدخول",
    registration: "التسجيل",
    complete: "مكتمل",
    notComplete: "غير مكتمل",
    details: "بيانات التسجيل",
    groups: { personal: "المعلومات الشخصية", academic: "المعلومات الأكاديمية", employment: "العمل والأهلية" },
    yes: "نعم",
    no: "لا",
    notFound: "تعذّر العثور على هذا المتدرب.",
  },
};

export const ADMIN_STATUSES: ApplicationStatus[] = ["under_review", "accepted", "rejected"];
