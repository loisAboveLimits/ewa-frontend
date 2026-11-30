import type { Localized } from "@/lib/i18n/config";

/**
 * Backend manual of the Admin Dashboard (/portals/admin/manual): how to use the EWA Drupal
 * backend as it is built (content types, categories, menus, forms, trainees, updates).
 * Text may use **bold**. A link's `path` is a Drupal path, opened on the backend in a new tab.
 */
export type ManualBlock =
  | { p: string }
  | { steps: string[] }
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } }
  | { tip: string }
  | { links: { label: string; path: string }[] };

export type ManualSection = { id: string; title: string; summary: string; blocks: ManualBlock[] };

export const manual: Localized<{ title: string; intro: string; contents: string; openInDrupal: string; sections: ManualSection[] }> = {
  en: {
    title: "Backend manual",
    intro: "How to manage the EWA website from the Drupal backend: trainees and applications, page content, programs, news, menus and forms. Sign in to Drupal with your administrator account; the links below open the right screen in a new tab.",
    contents: "Contents",
    openInDrupal: "Open in Drupal",
    sections: [
      {
        id: "overview",
        title: "How the website works",
        summary: "The website shows what is saved in Drupal, in English and Arabic.",
        blocks: [
          { p: "The website visitors see is built from the content saved in **Drupal** (the backend). You change text, images, programs, news and menus in Drupal; the website picks the change up **within about a minute**. You never edit the website itself." },
          { list: [
            "**Two languages:** every page, program and news item has an English version and an Arabic version. Open the item and use the **Translate** tab to edit the Arabic one.",
            "**Published / unpublished:** untick **Published** to hide an item from the website without deleting it.",
            "**This Admin Dashboard** (on the website) is for trainees: approving accounts and applications. Everything else is done in Drupal.",
          ] },
          { links: [
            { label: "Sign in to Drupal", path: "/user/login" },
            { label: "Content (all items)", path: "/admin/content" },
          ] },
        ],
      },
      {
        id: "trainees",
        title: "Trainees and applications",
        summary: "Approve new trainees and decide on each course they applied to.",
        blocks: [
          { p: "Every trainee has **two kinds of status**:" },
          { table: {
            head: ["Status", "Where", "What it does"],
            rows: [
              ["**Account status**", "This dashboard, or Drupal → People", "Under Review and Rejected trainees only see a status message. **Approved** trainees can use their dashboard."],
              ["**Application status**", "This dashboard (trainee page), or Drupal → Content → Application", "One per applied course. Shown on the trainee's course card: Under Review, Accepted! or Rejected."],
            ],
          } },
          { p: "New accounts and new applications always start as **Under Review**." },
          { steps: [
            "Open **Trainees** in this dashboard and click the **Under review** total to see who is waiting.",
            "Click **View** to open the trainee and check their registration details.",
            "Set the **Account status** (right side) to **Approved** or **Rejected**. It is saved straight away.",
            "For each applied course, choose its **Status**. Optionally set **Confirm seat by**: accepted trainees are asked to confirm their seat before that date. Click **Save**.",
            "When an accepted trainee clicks **Confirm my seat**, the course shows **Seat confirmed by the trainee**.",
          ] },
          { tip: "Trainees apply to more courses from a program page (Apply to this course) while signed in. Each new application appears here as Under Review." },
          { p: "The same information is in Drupal: **People** has an **Application status** column, and every application is an item of the content type **Application** (unpublished, so choose **Published status: - Any -** in the Content filter)." },
          { links: [
            { label: "People", path: "/admin/people" },
            { label: "Applications", path: "/admin/content?type=application&status=All" },
          ] },
        ],
      },
      {
        id: "content",
        title: "Editing website content",
        summary: "What each content type is for, and how to edit or add items.",
        blocks: [
          { table: {
            head: ["Content type", "Used for", "Main fields"],
            rows: [
              ["**Pages**", "Each page's banner: image, title and subtitle (Home, About, Why EWA, Programs, Contact…)", "Banner, Main Title, Sub-Title, Content"],
              ["**Sections**", "Blocks of text on pages, named after where they appear (e.g. \"About - Values EN\", \"Footer - Contact EN\")", "Main Title, Sub-Title, Content, Gallery"],
              ["**Programs**", "Every course on the Programs pages", "Program Type, Duration, Industry, Eligibility, Location, Next Intake, Credits, Image, Gallery, Content, Modules"],
              ["**Media Center**", "News & Articles, Events, Gallery, Success Stories, Graduate Projects, Campus & Facilities", "Taxonomy (category), Date, Image, Excerpt, Content, Gallery, Featured, Weight"],
              ["**Awards**", "The Awards page and the Awards slider of the Media Center", "Main Title, Date, Image, Content"],
              ["**Careers**", "Job openings on Join Us", "Main Title, Location, Excerpt, Image, Content"],
              ["**Teams**", "Board, management and staff on About", "Team Type, Position, Image, Excerpt, Content"],
              ["**Testimonies**", "Graduate stories", "Image, Content"],
              ["**Partners**", "Partner and sponsor logos (the logo tickers)", "Gallery (one image per logo)"],
            ],
          } },
          { p: "**To edit an item:**" },
          { steps: [
            "Go to **Content**, choose the **Content type** and click **Filter**.",
            "Click **Edit** next to the item, change what you need and click **Save**.",
            "For the Arabic version, open the item's **Translate** tab and click **Edit** on the Arabic row.",
          ] },
          { p: "**To add a program:**" },
          { steps: [
            "Content → **Add content** → **Programs**.",
            "Fill in the title, Program Type, Duration, Industry, Eligibility, Location, Next Intake, Credits, the image, gallery, content and modules.",
            "Under **URL alias**, enter **/programs/** followed by a short name with dashes, e.g. /programs/facilities-management. The website uses it as the program's address and for applications.",
            "Save, then use **Translate** to add the Arabic version.",
          ] },
          { tip: "Don't delete or rename Sections and Pages: the website finds them by their ID. Edit their text instead, or untick Published to hide one." },
          { p: "**Media Center items** appear in the list of their **Taxonomy** category. Tick **Featured** to highlight an item; a lower **Weight** shows it earlier." },
          { links: [
            { label: "Content", path: "/admin/content" },
            { label: "Add content", path: "/node/add" },
            { label: "Programs", path: "/admin/content?type=programs" },
          ] },
        ],
      },
      {
        id: "categories",
        title: "Categories",
        summary: "The lists used to group programs, news and team members.",
        blocks: [
          { p: "Categories are managed under **Structure → Taxonomy**. Choose **List terms** to add, rename or reorder them, and **Translate** for the Arabic names." },
          { table: {
            head: ["Category", "Used by", "Terms"],
            rows: [
              ["**Programs**", "Program Type of each program", "Diploma Programs, Short Courses, Summer Courses, Qualification Programs"],
              ["**Duration**", "Programs (filter on the Programs page)", "Less than 1 month, 1-3 months, 3-6 months, More than 6 months"],
              ["**Industry**", "Programs", "Energy, Water, Environment, Other"],
              ["**Eligibility**", "Programs", "All levels, High School, Undergraduate, Graduate"],
              ["**Media Center**", "Media Center items", "News & Articles, Events, Gallery, Success Stories, Graduate Projects, Campus & Facilities"],
              ["**Teams**", "Team members", "CEO, Board Member, Management, Employee"],
            ],
          } },
          { tip: "Renaming a term changes it everywhere it's used. Deleting a term removes it from every item that had it." },
          { links: [{ label: "Taxonomy", path: "/admin/structure/taxonomy" }] },
        ],
      },
      {
        id: "menus",
        title: "Menus",
        summary: "The main navigation and the footer links.",
        blocks: [
          { list: [
            "**Frontend Navigation:** the main menu at the top of the website, with its dropdowns.",
            "**Frontend Footer:** the link columns in the footer (About EWA, Why EWA, Programs, Support and Help).",
          ] },
          { steps: [
            "Go to **Structure → Menus** and click **Edit menu** next to the menu.",
            "**Add link:** enter the title and the link, e.g. /about or a full web address. Choose a **Parent link** to put it in a dropdown or footer column.",
            "Drag the links to change their order, then click **Save**.",
            "For the Arabic title, use the link's **Translate** tab.",
          ] },
          { list: [
            "A link set to **#** is shown as a heading only and can't be clicked (for dropdown titles).",
            "Links to other websites open in a new tab automatically.",
          ] },
          { links: [
            { label: "Main menu", path: "/admin/structure/menu/manage/front" },
            { label: "Footer menu", path: "/admin/structure/menu/manage/frontend-footer" },
          ] },
        ],
      },
      {
        id: "forms",
        title: "Forms and messages",
        summary: "Read what visitors send through the website forms.",
        blocks: [
          { p: "The website forms are **Webforms**: **EWA Contact Us** (Contact page) and **EWA Careers** (job applications). Every message is saved in Drupal under the form's **Results**. EWA Careers also e-mails each application to the site's main address; EWA Contact Us doesn't send e-mails yet." },
          { steps: [
            "Go to **Structure → Webforms**.",
            "Click **Results** next to the form to read the submissions.",
            "Use **Download** on the Results page to export them to a spreadsheet.",
            "To have messages e-mailed (or change who receives them), open the form's **Settings → Emails / Handlers** and add or edit an **Email** handler.",
          ] },
          { links: [{ label: "Webforms", path: "/admin/structure/webform" }] },
        ],
      },
      {
        id: "media",
        title: "Images and files",
        summary: "Upload images in the item you're editing.",
        blocks: [
          { list: [
            "Upload images in the item's **Image** or **Gallery** field, and fill in the **Alternative text** (a short description for screen readers).",
            "Use landscape photos of at least 1600 px wide for banners, and JPG or WebP for photos to keep pages fast. SVG works for logos.",
            "Uploaded media is listed under **Content → Media**.",
          ] },
          { links: [{ label: "Media", path: "/admin/content/media" }] },
        ],
      },
      {
        id: "users",
        title: "Staff accounts and roles",
        summary: "Who can do what in the backend.",
        blocks: [
          { table: {
            head: ["Role", "Can"],
            rows: [
              ["**Administrator**", "Everything in Drupal, and this Admin Dashboard (trainees and statuses)."],
              ["**Content editor**", "At the moment only basic backend access (the content overview). To let editors change content, give this role the permissions they need under **People → Roles**."],
              ["**Trainee**", "Only their own dashboard on the website. Given automatically at sign-up."],
            ],
          } },
          { steps: [
            "To add a staff member: **People → Add user**, enter the e-mail and a username, tick the role and save. They set their password through **Forgot password**.",
            "To stop someone signing in, edit the account and set **Status** to **Blocked**. Their data stays.",
          ] },
          { tip: "Give the Administrator role only to people who approve trainees or manage the site. Never share accounts or passwords." },
          { links: [
            { label: "People", path: "/admin/people" },
            { label: "Add user", path: "/admin/people/create" },
          ] },
        ],
      },
      {
        id: "updates",
        title: "Updating the backend (developers)",
        summary: "How code changes reach the live server.",
        blocks: [
          { steps: [
            "Upload the changed module folders by FTP over the live ones, e.g. modules/ewa_content_api and modules/ewa_trainee_fields. Use exactly the files from the local development copy.",
            "Sign in as administrator and open **/update.php**, then **Apply pending updates**.",
            "Or go to **Configuration → Development → Performance** and click **Clear all caches**: the EWA modules finish their setup there too.",
          ] },
          { tip: "If a page shows an error after an upload, the details are in Reports → Recent log messages." },
          { links: [
            { label: "Clear all caches", path: "/admin/config/development/performance" },
            { label: "Recent log messages", path: "/admin/reports/dblog" },
          ] },
        ],
      },
      {
        id: "help",
        title: "Common questions",
        summary: "Quick answers to everyday issues.",
        blocks: [
          { table: {
            head: ["Problem", "What to do"],
            rows: [
              ["My change isn't on the website", "Wait a minute and reload the page. Check the item is **Published**, and the Arabic translation too."],
              ["A trainee only sees \"under review\"", "Their **Account status** isn't Approved yet. Change it in Trainees."],
              ["A trainee can't sign in", "In Drupal → People, check the account is **Active** (not Blocked). They can reset the password with **Forgot password**."],
              ["A new program doesn't open", "Check its **URL alias** starts with /programs/ and that it's published."],
              ["Menu link in the wrong place", "Edit the menu, drag the link under the right parent, and save."],
            ],
          } },
        ],
      },
    ],
  },
  ar: {
    title: "دليل لوحة الإدارة",
    intro: "طريقة إدارة موقع الأكاديمية من لوحة إدارة دروبال: المتدربون والطلبات، ومحتوى الصفحات، والبرامج، والأخبار، والقوائم، والنماذج. سجّل الدخول إلى دروبال بحساب المشرف، والروابط أدناه تفتح الشاشة المطلوبة في تبويب جديد.",
    contents: "المحتويات",
    openInDrupal: "فتح في دروبال",
    sections: [
      {
        id: "overview",
        title: "كيف يعمل الموقع",
        summary: "يعرض الموقع ما هو محفوظ في دروبال باللغتين العربية والإنجليزية.",
        blocks: [
          { p: "يُبنى الموقع الذي يراه الزوار من المحتوى المحفوظ في **دروبال** (لوحة الإدارة). تُعدّل النصوص والصور والبرامج والأخبار والقوائم في دروبال، ويظهر التعديل على الموقع **خلال دقيقة تقريبًا**. لا يُعدَّل الموقع نفسه مباشرة." },
          { list: [
            "**لغتان:** لكل صفحة وبرنامج وخبر نسخة إنجليزية وأخرى عربية. افتح العنصر واستخدم تبويب **Translate** لتعديل النسخة العربية.",
            "**منشور / غير منشور:** ألغِ تحديد **Published** لإخفاء العنصر من الموقع دون حذفه.",
            "**لوحة تحكم المشرف هذه** (على الموقع) مخصصة للمتدربين: الموافقة على الحسابات والطلبات. أما بقية الأعمال فتتم في دروبال.",
          ] },
          { links: [
            { label: "تسجيل الدخول إلى دروبال", path: "/user/login" },
            { label: "المحتوى (جميع العناصر)", path: "/admin/content" },
          ] },
        ],
      },
      {
        id: "trainees",
        title: "المتدربون والطلبات",
        summary: "الموافقة على المتدربين الجدد واتخاذ القرار في كل برنامج تقدّموا إليه.",
        blocks: [
          { p: "لكل متدرب **نوعان من الحالة**:" },
          { table: {
            head: ["الحالة", "مكانها", "ماذا تفعل"],
            rows: [
              ["**حالة الحساب**", "هذه اللوحة، أو دروبال ← People", "المتدرب قيد المراجعة أو المرفوض يرى رسالة الحالة فقط. أما **المقبول** فيستطيع استخدام لوحته."],
              ["**حالة الطلب**", "هذه اللوحة (صفحة المتدرب)، أو دروبال ← Content ← Application", "حالة لكل برنامج متقدَّم إليه، تظهر على بطاقة البرنامج لدى المتدرب: قيد المراجعة أو مقبول! أو غير مقبول."],
            ],
          } },
          { p: "تبدأ الحسابات والطلبات الجديدة دائمًا بحالة **قيد المراجعة**." },
          { steps: [
            "افتح **المتدربون** في هذه اللوحة واضغط على إجمالي **قيد المراجعة** لرؤية من ينتظر.",
            "اضغط **عرض** لفتح صفحة المتدرب ومراجعة بيانات تسجيله.",
            "اختر **حالة الحساب** (في الجانب) **مقبول** أو **مرفوض**، وتُحفظ فورًا.",
            "لكل برنامج متقدَّم إليه اختر **الحالة**، ويمكنك تحديد **تأكيد المقعد قبل** ليُطلب من المتدرب المقبول تأكيد مقعده قبل ذلك التاريخ. ثم اضغط **حفظ**.",
            "عندما يضغط المتدرب المقبول **تأكيد مقعدي** يظهر على البرنامج **أكّد المتدرب مقعده**.",
          ] },
          { tip: "يتقدّم المتدربون إلى برامج إضافية من صفحة البرنامج (قدّم على هذا البرنامج) وهم مسجّلو الدخول، ويظهر كل طلب جديد هنا بحالة قيد المراجعة." },
          { p: "المعلومات نفسها موجودة في دروبال: في **People** عمود **Application status**، وكل طلب هو عنصر من نوع المحتوى **Application** (غير منشور، لذا اختر **Published status: - Any -** في فلتر المحتوى)." },
          { links: [
            { label: "المستخدمون (People)", path: "/admin/people" },
            { label: "الطلبات", path: "/admin/content?type=application&status=All" },
          ] },
        ],
      },
      {
        id: "content",
        title: "تعديل محتوى الموقع",
        summary: "استخدام كل نوع محتوى، وطريقة تعديل العناصر أو إضافتها.",
        blocks: [
          { table: {
            head: ["نوع المحتوى", "يُستخدم في", "أهم الحقول"],
            rows: [
              ["**Pages**", "بانر كل صفحة: الصورة والعنوان والعنوان الفرعي (الرئيسية، من نحن، لماذا الأكاديمية، البرامج، تواصل معنا…)", "Banner، Main Title، Sub-Title، Content"],
              ["**Sections**", "أقسام النصوص داخل الصفحات، وأسماؤها تدل على مكانها (مثل \"About - Values EN\" و\"Footer - Contact EN\")", "Main Title، Sub-Title، Content، Gallery"],
              ["**Programs**", "كل برنامج في صفحات البرامج", "Program Type، Duration، Industry، Eligibility، Location، Next Intake، Credits، Image، Gallery، Content، Modules"],
              ["**Media Center**", "الأخبار والمقالات، الفعاليات، المعرض، قصص النجاح، مشاريع الخريجين، الحرم والمرافق", "Taxonomy (التصنيف)، Date، Image، Excerpt، Content، Gallery، Featured، Weight"],
              ["**Awards**", "صفحة الجوائز وشريط الجوائز في المركز الإعلامي", "Main Title، Date، Image، Content"],
              ["**Careers**", "الوظائف الشاغرة في صفحة انضم إلينا", "Main Title، Location، Excerpt، Image، Content"],
              ["**Teams**", "مجلس الإدارة والإدارة والموظفون في صفحة من نحن", "Team Type، Position، Image، Excerpt، Content"],
              ["**Testimonies**", "قصص الخريجين", "Image، Content"],
              ["**Partners**", "شعارات الشركاء والرعاة (شرائط الشعارات)", "Gallery (صورة لكل شعار)"],
            ],
          } },
          { p: "**لتعديل عنصر:**" },
          { steps: [
            "اذهب إلى **Content**، واختر **Content type** ثم اضغط **Filter**.",
            "اضغط **Edit** بجانب العنصر، وعدّل ما تريد ثم اضغط **Save**.",
            "للنسخة العربية افتح تبويب **Translate** للعنصر واضغط **Edit** في صف العربية.",
          ] },
          { p: "**لإضافة برنامج:**" },
          { steps: [
            "Content ← **Add content** ← **Programs**.",
            "أدخل العنوان وProgram Type وDuration وIndustry وEligibility وLocation وNext Intake وCredits والصورة والمعرض والمحتوى والوحدات.",
            "في **URL alias** اكتب **/programs/** ثم اسمًا قصيرًا بالإنجليزية تفصل كلماته شرطات، مثل /programs/facilities-management. يستخدمه الموقع عنوانًا للبرنامج وللتقديم عليه.",
            "احفظ، ثم استخدم **Translate** لإضافة النسخة العربية.",
          ] },
          { tip: "لا تحذف أو تُعِد تسمية Sections وPages؛ فالموقع يجدها بمعرّفها. عدّل نصوصها بدلًا من ذلك، أو ألغِ Published لإخفاء أحدها." },
          { p: "**عناصر المركز الإعلامي** تظهر في قائمة تصنيفها (**Taxonomy**). حدّد **Featured** لإبراز عنصر، والقيمة الأقل في **Weight** تعرضه أولًا." },
          { links: [
            { label: "المحتوى", path: "/admin/content" },
            { label: "إضافة محتوى", path: "/node/add" },
            { label: "البرامج", path: "/admin/content?type=programs" },
          ] },
        ],
      },
      {
        id: "categories",
        title: "التصنيفات",
        summary: "القوائم التي تُجمَّع بها البرامج والأخبار وأعضاء الفريق.",
        blocks: [
          { p: "تُدار التصنيفات من **Structure ← Taxonomy**. اختر **List terms** للإضافة أو إعادة التسمية أو الترتيب، و**Translate** للأسماء العربية." },
          { table: {
            head: ["التصنيف", "يُستخدم في", "القيم"],
            rows: [
              ["**Programs**", "نوع كل برنامج", "Diploma Programs، Short Courses، Summer Courses، Qualification Programs"],
              ["**Duration**", "البرامج (فلتر صفحة البرامج)", "Less than 1 month، 1-3 months، 3-6 months، More than 6 months"],
              ["**Industry**", "البرامج", "Energy، Water، Environment، Other"],
              ["**Eligibility**", "البرامج", "All levels، High School، Undergraduate، Graduate"],
              ["**Media Center**", "عناصر المركز الإعلامي", "News & Articles، Events، Gallery، Success Stories، Graduate Projects، Campus & Facilities"],
              ["**Teams**", "أعضاء الفريق", "CEO، Board Member، Management، Employee"],
            ],
          } },
          { tip: "إعادة تسمية قيمة تغيّرها في كل مكان تُستخدم فيه، وحذفها يزيلها من كل العناصر المرتبطة بها." },
          { links: [{ label: "التصنيفات", path: "/admin/structure/taxonomy" }] },
        ],
      },
      {
        id: "menus",
        title: "القوائم",
        summary: "القائمة الرئيسية وروابط التذييل.",
        blocks: [
          { list: [
            "**Frontend Navigation:** القائمة الرئيسية أعلى الموقع مع قوائمها المنسدلة.",
            "**Frontend Footer:** أعمدة الروابط في التذييل (عن الأكاديمية، لماذا الأكاديمية، البرامج، الدعم والمساعدة).",
          ] },
          { steps: [
            "اذهب إلى **Structure ← Menus** واضغط **Edit menu** بجانب القائمة.",
            "**Add link:** أدخل العنوان والرابط، مثل /about أو عنوان موقع كامل. اختر **Parent link** لوضعه داخل قائمة منسدلة أو عمود في التذييل.",
            "اسحب الروابط لتغيير ترتيبها ثم اضغط **Save**.",
            "للعنوان العربي استخدم تبويب **Translate** للرابط.",
          ] },
          { list: [
            "الرابط الذي قيمته **#** يظهر عنوانًا فقط ولا يمكن الضغط عليه (لعناوين القوائم المنسدلة).",
            "الروابط إلى مواقع أخرى تُفتح في تبويب جديد تلقائيًا.",
          ] },
          { links: [
            { label: "القائمة الرئيسية", path: "/admin/structure/menu/manage/front" },
            { label: "قائمة التذييل", path: "/admin/structure/menu/manage/frontend-footer" },
          ] },
        ],
      },
      {
        id: "forms",
        title: "النماذج والرسائل",
        summary: "قراءة ما يرسله الزوار عبر نماذج الموقع.",
        blocks: [
          { p: "نماذج الموقع هي **Webforms**: **EWA Contact Us** (صفحة تواصل معنا) و**EWA Careers** (طلبات التوظيف). تُحفظ كل رسالة في دروبال ضمن **Results** للنموذج. ويرسل نموذج EWA Careers كل طلب بالبريد إلى العنوان الرئيسي للموقع، أما EWA Contact Us فلا يرسل بريدًا حاليًا." },
          { steps: [
            "اذهب إلى **Structure ← Webforms**.",
            "اضغط **Results** بجانب النموذج لقراءة الرسائل.",
            "استخدم **Download** في صفحة النتائج لتصديرها إلى جدول بيانات.",
            "لإرسال الرسائل بالبريد (أو تغيير مستلميها) افتح **Settings ← Emails / Handlers** للنموذج وأضف أو عدّل معالجًا من نوع **Email**.",
          ] },
          { links: [{ label: "النماذج", path: "/admin/structure/webform" }] },
        ],
      },
      {
        id: "media",
        title: "الصور والملفات",
        summary: "ارفع الصور داخل العنصر الذي تعدّله.",
        blocks: [
          { list: [
            "ارفع الصور في حقل **Image** أو **Gallery** للعنصر، واكتب **Alternative text** (وصفًا قصيرًا لقارئات الشاشة).",
            "استخدم صورًا أفقية لا يقل عرضها عن 1600 بكسل للبانرات، وصيغة JPG أو WebP للصور لتبقى الصفحات سريعة. صيغة SVG مناسبة للشعارات.",
            "الوسائط المرفوعة موجودة في **Content ← Media**.",
          ] },
          { links: [{ label: "الوسائط", path: "/admin/content/media" }] },
        ],
      },
      {
        id: "users",
        title: "حسابات الموظفين والصلاحيات",
        summary: "من يستطيع فعل ماذا في لوحة الإدارة.",
        blocks: [
          { table: {
            head: ["الدور", "الصلاحيات"],
            rows: [
              ["**Administrator**", "كل شيء في دروبال، وهذه اللوحة (المتدربون والحالات)."],
              ["**Content editor**", "حاليًا وصول أساسي فقط إلى لوحة الإدارة (قائمة المحتوى). للسماح للمحررين بتعديل المحتوى امنح هذا الدور الصلاحيات المطلوبة من **People ← Roles**."],
              ["**Trainee**", "لوحته الخاصة على الموقع فقط، ويُمنح تلقائيًا عند التسجيل."],
            ],
          } },
          { steps: [
            "لإضافة موظف: **People ← Add user**، أدخل البريد واسم المستخدم، وحدّد الدور ثم احفظ. يعيّن كلمة المرور بنفسه من **نسيت كلمة المرور**.",
            "لمنع شخص من تسجيل الدخول عدّل حسابه واجعل **Status** = **Blocked**، وتبقى بياناته محفوظة.",
          ] },
          { tip: "امنح دور Administrator فقط لمن يوافق على المتدربين أو يدير الموقع، ولا تشارك الحسابات أو كلمات المرور." },
          { links: [
            { label: "المستخدمون", path: "/admin/people" },
            { label: "إضافة مستخدم", path: "/admin/people/create" },
          ] },
        ],
      },
      {
        id: "updates",
        title: "تحديث لوحة الإدارة (للمطورين)",
        summary: "كيف تصل التعديلات البرمجية إلى الخادم.",
        blocks: [
          { steps: [
            "ارفع مجلدات الوحدات المعدّلة عبر FTP فوق الموجودة على الخادم، مثل modules/ewa_content_api وmodules/ewa_trainee_fields، وبنفس ملفات نسخة التطوير المحلية تمامًا.",
            "سجّل الدخول كمشرف وافتح **/update.php** ثم **Apply pending updates**.",
            "أو اذهب إلى **Configuration ← Development ← Performance** واضغط **Clear all caches**، فوحدات الأكاديمية تكمل إعدادها هناك أيضًا.",
          ] },
          { tip: "إذا ظهر خطأ في صفحة بعد الرفع، فالتفاصيل في Reports ← Recent log messages." },
          { links: [
            { label: "مسح الذاكرة المؤقتة", path: "/admin/config/development/performance" },
            { label: "سجل الأحداث", path: "/admin/reports/dblog" },
          ] },
        ],
      },
      {
        id: "help",
        title: "أسئلة شائعة",
        summary: "إجابات سريعة لمشكلات يومية.",
        blocks: [
          { table: {
            head: ["المشكلة", "الحل"],
            rows: [
              ["تعديلي لا يظهر على الموقع", "انتظر دقيقة وأعد تحميل الصفحة، وتأكد أن العنصر **Published** وكذلك ترجمته العربية."],
              ["المتدرب يرى \"قيد المراجعة\" فقط", "**حالة حسابه** لم تصبح مقبولة بعد. غيّرها من المتدربون."],
              ["المتدرب لا يستطيع تسجيل الدخول", "في دروبال ← People تأكد أن الحساب **Active** وليس Blocked. ويمكنه إعادة تعيين كلمة المرور من **نسيت كلمة المرور**."],
              ["برنامج جديد لا يفتح", "تأكد أن **URL alias** يبدأ بـ /programs/ وأنه منشور."],
              ["رابط في مكان خاطئ في القائمة", "عدّل القائمة واسحب الرابط تحت الأب الصحيح ثم احفظ."],
            ],
          } },
        ],
      },
    ],
  },
};
