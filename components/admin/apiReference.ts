/**
 * API reference of the Admin Dashboard (/portals/admin/api): every API built for the EWA site.
 * Drupal = the backend (modules ewa_content_api, ewa_menu_api and the "EWA … API's" Views);
 * Website = the Next.js API routes in app/api (called by the browser, they pass requests on to Drupal).
 * Keep this list in step when an API is added or changed.
 */
export type ApiAccess = "public" | "signed_in" | "admin" | "server";
export type ApiEntry = { method: "GET" | "POST" | "GET · POST"; path: string; access: ApiAccess; en: string; ar: string };
export type ApiGroup = { id: string; en: string; ar: string; source: string; items: ApiEntry[] };

export const drupalApis: ApiGroup[] = [
  {
    id: "pages",
    en: "Pages, sections and menus",
    ar: "الصفحات والأقسام والقوائم",
    source: "Views: EWA Pages API's, EWA Sections API's · module ewa_menu_api",
    items: [
      { method: "GET", path: "/api/page/{nid}/{lang}", access: "public", en: "A page's banner: image, title and subtitle.", ar: "بانر الصفحة: الصورة والعنوان والعنوان الفرعي." },
      { method: "GET", path: "/api/page/content/{nid}/{lang}", access: "public", en: "A page's main content.", ar: "المحتوى الرئيسي للصفحة." },
      { method: "GET", path: "/api/section/{nid}/{lang}", access: "public", en: "One section of a page (title, subtitle, content, gallery).", ar: "قسم من صفحة (العنوان والعنوان الفرعي والمحتوى والمعرض)." },
      { method: "GET", path: "/api/menu/{menu}/{lang}", access: "public", en: "A menu as a tree: front (main navigation) or frontend-footer.", ar: "قائمة على شكل شجرة: front (القائمة الرئيسية) أو frontend-footer (التذييل)." },
    ],
  },
  {
    id: "programs",
    en: "Programs",
    ar: "البرامج",
    source: "module ewa_content_api (ProgramsApiController) · View: EWA Program Taxonomy API's",
    items: [
      { method: "GET", path: "/api/programs/{lang}", access: "public", en: "All programs with the filter terms and their counts (Programs page).", ar: "جميع البرامج مع قيم الفلاتر وأعدادها (صفحة البرامج)." },
      { method: "GET", path: "/api/program/{slug}/{lang}", access: "public", en: "One program: content, modules, gallery and details.", ar: "برنامج واحد: المحتوى والوحدات والمعرض والتفاصيل." },
      { method: "GET", path: "/api/program/taxonomy/{lang}", access: "public", en: "The program types with their images (home page programs wheel).", ar: "أنواع البرامج مع صورها (عجلة البرامج في الصفحة الرئيسية)." },
    ],
  },
  {
    id: "media",
    en: "Media Center",
    ar: "المركز الإعلامي",
    source: "module ewa_content_api (MediaCenterApiController, MediaPostApiController) · View: EWA Media Center API's",
    items: [
      { method: "GET", path: "/api/media/posts/{category}/{lang}", access: "public", en: "All posts of a category (or all), newest first.", ar: "جميع منشورات تصنيف (أو الكل)، الأحدث أولًا." },
      { method: "GET", path: "/api/media/featured/{category}/{lang}", access: "public", en: "Featured posts of a category (?limit=).", ar: "المنشورات المميزة لتصنيف (?limit=)." },
      { method: "GET", path: "/api/media/latest/{category}/{lang}", access: "public", en: "Latest posts; for Events, the upcoming ones soonest first.", ar: "أحدث المنشورات؛ وللفعاليات القادمة الأقرب أولًا." },
      { method: "GET", path: "/api/media/post/{category}/{slug}/{lang}", access: "public", en: "One post with its content and gallery.", ar: "منشور واحد بمحتواه ومعرضه." },
      { method: "GET", path: "/api/media/category/{tid}/{lang}", access: "public", en: "Posts of a category by its term ID.", ar: "منشورات تصنيف حسب رقم التصنيف." },
      { method: "GET", path: "/api/media/campus/{lang}", access: "public", en: "Campus & Facilities items.", ar: "عناصر الحرم والمرافق." },
      { method: "GET", path: "/api/media/gallery/{nid|all}/{lang}", access: "public", en: "Gallery images.", ar: "صور المعرض." },
    ],
  },
  {
    id: "about",
    en: "Awards, careers, team, partners, testimonies",
    ar: "الجوائز والوظائف والفريق والشركاء والشهادات",
    source: "module ewa_content_api · Views: EWA Teams, EWA Partners, EWA Testimonies API's",
    items: [
      { method: "GET", path: "/api/awards/{lang}", access: "public", en: "All awards, newest first (Awards page and slider).", ar: "جميع الجوائز، الأحدث أولًا (صفحة الجوائز والشريط)." },
      { method: "GET", path: "/api/careers/{lang}", access: "public", en: "Job openings for the Join Us carousel (?limit=).", ar: "الوظائف الشاغرة لشريط صفحة انضم إلينا (?limit=)." },
      { method: "GET", path: "/api/career/{slug}/{lang}", access: "public", en: "One job opening.", ar: "وظيفة واحدة." },
      { method: "GET", path: "/api/team/{lang}", access: "public", en: "All team members.", ar: "جميع أعضاء الفريق." },
      { method: "GET", path: "/api/team/{slug}/{lang}", access: "public", en: "One team member's profile.", ar: "الملف التعريفي لعضو فريق." },
      { method: "GET", path: "/api/teams/{lang}", access: "public", en: "Team members as a Drupal View (the site now uses /api/team).", ar: "أعضاء الفريق كعرض دروبال (يستخدم الموقع حاليًا /api/team)." },
      { method: "GET", path: "/api/partners/{nid|all}/{lang}", access: "public", en: "Partner and sponsor logos (logo tickers).", ar: "شعارات الشركاء والرعاة (شرائط الشعارات)." },
      { method: "GET", path: "/api/testimonies/{nid|all}/{lang}", access: "public", en: "Graduate stories.", ar: "قصص الخريجين." },
    ],
  },
  {
    id: "forms",
    en: "Forms",
    ar: "النماذج",
    source: "module ewa_content_api (WebformApiController)",
    items: [
      { method: "GET", path: "/api/webform/{webform_id}", access: "public", en: "A form's select options (ewa_contact_us, ewa_careers, ewa_company_needs only).", ar: "خيارات القوائم في نموذج (ewa_contact_us وewa_careers وewa_company_needs فقط)." },
      { method: "POST", path: "/api/webform/{webform_id}", access: "public", en: "Sends a contact message, a job application (with CV) or a Company Needs request to the form's Results; contact messages and company requests are e-mailed to the admins.", ar: "يرسل رسالة تواصل أو طلب توظيف (مع السيرة الذاتية) أو طلب احتياج شركة إلى نتائج النموذج؛ وتُرسل رسائل التواصل وطلبات الشركات إلى المشرفين بالبريد." },
    ],
  },
  {
    id: "auth",
    en: "Sign-in and accounts",
    ar: "تسجيل الدخول والحسابات",
    source: "module ewa_content_api (AuthApiController, RegisterApiController, PasswordApiController, ProfileApiController)",
    items: [
      { method: "POST", path: "/api/auth/login", access: "server", en: "Signs in with e-mail / username / National ID and password; returns the user and a session.", ar: "تسجيل الدخول بالبريد أو اسم المستخدم أو رقم الهوية وكلمة المرور، ويعيد المستخدم والجلسة." },
      { method: "GET", path: "/api/auth/me", access: "signed_in", en: "The signed-in user: profile, registration complete, admin, account status.", ar: "المستخدم الحالي: الملف، واكتمال التسجيل، وصلاحية المشرف، وحالة الحساب." },
      { method: "POST", path: "/api/auth/signup", access: "server", en: "Create your Account: e-mail, mobile, password and the program applied to.", ar: "إنشاء حساب: البريد والجوال وكلمة المرور والبرنامج المتقدَّم إليه." },
      { method: "POST", path: "/api/auth/complete", access: "signed_in", en: "Completes the registration (the multi-step form after sign-up).", ar: "إكمال التسجيل (النموذج متعدد الخطوات بعد إنشاء الحساب)." },
      { method: "POST", path: "/api/auth/profile", access: "signed_in", en: "The trainee updates their own details (My Profile).", ar: "تحديث المتدرب لبياناته (ملفي الشخصي)." },
      { method: "POST", path: "/api/auth/register", access: "server", en: "Earlier one-step registration with all details (kept for the old form).", ar: "التسجيل السابق بخطوة واحدة بكل البيانات (محفوظ للنموذج القديم)." },
      { method: "POST", path: "/api/auth/programs", access: "signed_in", en: "Earlier \"Apply for a course\": adds program categories to the account.", ar: "\"التقديم على برنامج\" السابق: يضيف تصنيفات برامج إلى الحساب." },
      { method: "POST", path: "/api/auth/password/forgot", access: "server", en: "E-mails a one-time link to set a new password.", ar: "يرسل رابطًا لمرة واحدة لتعيين كلمة مرور جديدة." },
      { method: "POST", path: "/api/auth/password/reset", access: "server", en: "Sets the new password from that link.", ar: "يعيّن كلمة المرور الجديدة من ذلك الرابط." },
    ],
  },
  {
    id: "applications",
    en: "Trainee applications",
    ar: "طلبات المتدربين",
    source: "module ewa_content_api (ApplicationsApiController) · content type Application (ewa_trainee_fields)",
    items: [
      { method: "GET", path: "/api/applications", access: "signed_in", en: "The trainee's applications with their status (Trainee Dashboard).", ar: "طلبات المتدرب مع حالاتها (لوحة المتدرب)." },
      { method: "POST", path: "/api/applications", access: "signed_in", en: "Applies to a program; the application starts as Under Review.", ar: "التقديم على برنامج، ويبدأ الطلب بحالة قيد المراجعة." },
      { method: "POST", path: "/api/applications/{id}/confirm", access: "signed_in", en: "Confirm my seat (accepted applications only).", ar: "تأكيد المقعد (للطلبات المقبولة فقط)." },
    ],
  },
  {
    id: "admin",
    en: "Admin Dashboard",
    ar: "لوحة تحكم المشرف",
    source: "module ewa_content_api (AdminApiController)",
    items: [
      { method: "GET", path: "/api/admin/trainees", access: "admin", en: "Trainees with their applications and totals; ?q= search, ?status=, ?applications=under_review, ?page=.", ar: "المتدربون مع طلباتهم والإجماليات؛ ?q= للبحث و?status= و?applications=under_review و?page=." },
      { method: "GET", path: "/api/admin/trainees/{uid}", access: "admin", en: "One trainee with all registration details and applications.", ar: "متدرب واحد بكل بيانات التسجيل والطلبات." },
      { method: "POST", path: "/api/admin/trainees/{uid}/status", access: "admin", en: "Sets the account status (Under Review / Approved / Rejected).", ar: "تعيين حالة الحساب (قيد المراجعة / مقبول / مرفوض)." },
      { method: "POST", path: "/api/admin/applications/{id}", access: "admin", en: "Sets an application's status and \"Confirm seat by\" date.", ar: "تعيين حالة الطلب وتاريخ \"تأكيد المقعد قبل\"." },
      { method: "GET", path: "/api/admin/submissions/{webform_id}", access: "admin", en: "Company Needs requests (ewa_company_needs) or Contact us messages (ewa_contact_us), newest first; ?q= search, ?page=.", ar: "طلبات احتياج الشركات (ewa_company_needs) أو رسائل تواصل معنا (ewa_contact_us)، الأحدث أولًا؛ ?q= للبحث و?page=." },
    ],
  },
];

export const websiteApis: ApiGroup[] = [
  {
    id: "web-auth",
    en: "Sign-in and accounts",
    ar: "تسجيل الدخول والحسابات",
    source: "app/api/auth",
    items: [
      { method: "POST", path: "/api/auth/login", access: "public", en: "Sign-in form: signs in with Drupal and keeps the session in secure cookies.", ar: "نموذج الدخول: يسجّل الدخول في دروبال ويحفظ الجلسة في ملفات تعريف آمنة." },
      { method: "GET · POST", path: "/api/auth/logout", access: "public", en: "Signs out (Drupal too) and clears the sign-in cookies.", ar: "تسجيل الخروج (من دروبال أيضًا) ومسح ملفات تعريف الدخول." },
      { method: "POST", path: "/api/auth/signup", access: "public", en: "Create your Account form.", ar: "نموذج إنشاء الحساب." },
      { method: "POST", path: "/api/auth/complete", access: "signed_in", en: "Complete your Registration form.", ar: "نموذج إكمال التسجيل." },
      { method: "POST", path: "/api/auth/profile", access: "signed_in", en: "My Profile form.", ar: "نموذج ملفي الشخصي." },
      { method: "POST", path: "/api/auth/register", access: "public", en: "Earlier one-step registration form.", ar: "نموذج التسجيل السابق بخطوة واحدة." },
      { method: "POST", path: "/api/auth/programs", access: "signed_in", en: "Earlier Apply for a course page.", ar: "صفحة التقديم على برنامج السابقة." },
      { method: "POST", path: "/api/auth/password/forgot", access: "public", en: "Forgot password form.", ar: "نموذج نسيت كلمة المرور." },
      { method: "POST", path: "/api/auth/password/reset", access: "public", en: "Set a new password form.", ar: "نموذج تعيين كلمة مرور جديدة." },
    ],
  },
  {
    id: "web-applications",
    en: "Applications and Admin Dashboard",
    ar: "الطلبات ولوحة المشرف",
    source: "app/api/applications · app/api/admin",
    items: [
      { method: "POST", path: "/api/applications", access: "signed_in", en: "Apply to this course (program page).", ar: "زر التقديم على البرنامج (صفحة البرنامج)." },
      { method: "POST", path: "/api/applications/{id}/confirm", access: "signed_in", en: "Confirm my seat (Trainee Dashboard).", ar: "زر تأكيد مقعدي (لوحة المتدرب)." },
      { method: "POST", path: "/api/admin/trainees/{uid}/status", access: "admin", en: "Account status select (this dashboard).", ar: "قائمة حالة الحساب (هذه اللوحة)." },
      { method: "POST", path: "/api/admin/applications/{id}", access: "admin", en: "Application status and seat date (this dashboard).", ar: "حالة الطلب وتاريخ المقعد (هذه اللوحة)." },
    ],
  },
  {
    id: "web-forms",
    en: "Forms and checks",
    ar: "النماذج والفحص",
    source: "app/api/contact · app/api/company-needs · app/api/careers · app/api/health",
    items: [
      { method: "GET · POST", path: "/api/contact", access: "public", en: "Contact form: its options, then sends the message (webform EWA Contact Us).", ar: "نموذج التواصل: خياراته ثم إرسال الرسالة (نموذج EWA Contact Us)." },
      { method: "POST", path: "/api/company-needs", access: "public", en: "Company Needs form (/sponsors): sends the company's specializations and number of trainees (webform EWA Company Needs).", ar: "نموذج احتياج الشركات (/sponsors): يرسل التخصصات وعدد المتدربين المطلوبين (نموذج EWA Company Needs)." },
      { method: "GET · POST", path: "/api/careers/apply", access: "public", en: "Job application form with CV upload (webform EWA Careers).", ar: "نموذج التقديم على وظيفة مع رفع السيرة الذاتية (نموذج EWA Careers)." },
      { method: "GET", path: "/api/health", access: "public", en: "Checks the website can reach Drupal (for deployments; shows no secrets).", ar: "يتحقق من اتصال الموقع بدروبال (للنشر؛ لا يعرض أي أسرار)." },
    ],
  },
];
