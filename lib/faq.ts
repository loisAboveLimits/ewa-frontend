// FAQ page content (app/[lang]/faq/page.tsx), English and Arabic.
// Based on the FAQ of the current EWA website (ewa.edu.sa/faq).
import type { Locale } from "@/lib/i18n/config";
import type { PageKey } from "@/lib/pages";

export type FaqItem = {
  id: string;
  question: string;
  /** Paragraphs of the answer. */
  answer: string[];
  /** Bullet list under the paragraphs (e.g. the admission requirements). */
  list?: string[];
  /** Answer as HTML (questions from Drupal); shown instead of `answer` / `list`. */
  html?: string;
  /** A link under the answer: a page of the site (`page`), or an address from Drupal (`href`). */
  link?: { page?: PageKey; href?: string; external?: boolean; label: string };
};

export type FaqContent = {
  title: string;
  intro: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
  items: FaqItem[];
};

const en: FaqContent = {
  title: "Frequently Asked Questions",
  intro:
    "Answers to the questions we hear most often from applicants, trainees and sponsoring companies — about admission, registration, sponsorship and life at the Academy.",
  ctaTitle: "Still Have Questions?",
  ctaText: "Our team is happy to help. Send us your question and we'll get back to you.",
  ctaButton: "Contact Us",
  items: [
    {
      id: "become-sponsor",
      question: "How do I become a sponsor?",
      answer: [
        "Companies interested in sponsoring trainees can send their request through our Sponsors page, choosing the specializations and number of trainees they need, and our partnerships team will get in touch with you.",
      ],
      link: { page: "sponsors", label: "Send a sponsorship request" },
    },
    {
      id: "get-sponsored",
      question: "How can I get sponsored?",
      answer: [
        "Register your details with EWA. When a sponsoring company contacts the Academy, we reach out to the applicants who match its requirements.",
      ],
    },
    {
      id: "accommodation",
      question: "Is accommodation available for trainees?",
      answer: ["Yes. EWA provides trainee housing with a capacity of 300 trainees."],
    },
    {
      id: "registration-opens",
      question: "When does registration open?",
      answer: [
        "Registration is open all year round. Because training is linked to employment, each intake depends on the needs of the sponsoring companies.",
      ],
    },
    {
      id: "priority",
      question: "Is registration prioritized by application date?",
      answer: ["No. Applications are not prioritized by the date they were submitted."],
    },
    {
      id: "specializations",
      question: "What specializations does EWA offer?",
      answer: [
        "EWA specializes in the water and power sectors. You can find every program, with its details, on the Programs page.",
      ],
      link: { page: "programs", label: "Browse our programs" },
    },
    {
      id: "requirements",
      question: "What are the admission requirements?",
      answer: ["Applicants must meet all of the following:"],
      list: [
        "Saudi nationality.",
        "Under 24 years of age.",
        "A high school average of at least 75%.",
        "At least 60% in both the General Aptitude (Qudurat) and Achievement (Tahsili) tests of the National Center for Assessment.",
        "No previous support from the Human Resources Development Fund (HRDF).",
        "Not registered with the General Organization for Social Insurance (GOSI). Applicants who are registered must provide a statement of their periods out of work before starting.",
        "Pass the English and Mathematics placement tests.",
        "Pass the personal interview.",
        "Pass a medical examination at an approved medical center.",
        "Complete the online application.",
      ],
    },
    {
      id: "non-saudi",
      question: "Can non-Saudis or children of Saudi mothers apply?",
      answer: ["No. Registration is open to Saudi nationals only."],
    },
    {
      id: "another-company",
      question: "If I'm not accepted after an interview with one company, can I interview with another?",
      answer: ["Yes, as long as you meet the requirements of the other sponsoring company."],
    },
    {
      id: "id-card",
      question: "When will I receive my trainee ID card?",
      answer: ["You receive your trainee ID card on your first day at the Academy."],
    },
    {
      id: "distance-learning",
      question: "Can I study through distance learning?",
      answer: [
        "No. Training is delivered on campus. EWA's e-learning portal supports the theoretical part of the courses only.",
      ],
    },
    {
      id: "reapply",
      question: "If I withdraw, can I apply again?",
      answer: [
        "If you have already been registered under the Human Resources Development Fund (HRDF) support, you can't be registered again.",
      ],
    },
    {
      id: "no-response",
      question: "What if I don't hear back about my application?",
      answer: [
        "If you don't receive a text message or a call within two weeks of applying, your application hasn't been shortlisted for that program — but you may still be considered for other EWA programs.",
      ],
    },
  ],
};

const ar: FaqContent = {
  title: "الأسئلة الشائعة",
  intro:
    "إجابات عن أكثر الأسئلة التي تصلنا من المتقدمين والمتدربين والشركات الراعية حول القبول والتسجيل والرعاية والحياة في الأكاديمية.",
  ctaTitle: "هل لديك سؤال آخر؟",
  ctaText: "يسعد فريقنا بمساعدتك. أرسل لنا سؤالك وسنتواصل معك.",
  ctaButton: "تواصل معنا",
  items: [
    {
      id: "become-sponsor",
      question: "كيف أصبح راعيًا؟",
      answer: [
        "يمكن للشركات الراغبة في رعاية المتدربين إرسال طلبها عبر صفحة الرعاة، مع تحديد التخصصات وعدد المتدربين المطلوبين، وسيتواصل معكم فريق الشراكات.",
      ],
      link: { page: "sponsors", label: "أرسل طلب رعاية" },
    },
    {
      id: "get-sponsored",
      question: "كيف أحصل على رعاية من إحدى الشركات؟",
      answer: [
        "سجّل بياناتك لدى الأكاديمية، وعندما تتواصل معنا شركة راعية نتواصل مع المتقدمين الذين تنطبق عليهم متطلباتها.",
      ],
    },
    {
      id: "accommodation",
      question: "هل يتوفر سكن للمتدربين؟",
      answer: ["نعم، توفر الأكاديمية سكنًا للمتدربين بسعة 300 متدرب."],
    },
    {
      id: "registration-opens",
      question: "متى يبدأ التسجيل؟",
      answer: [
        "التسجيل مفتوح طوال العام، ولأن التدريب مرتبط بالتوظيف فإن كل دفعة تعتمد على احتياج الشركات الراعية.",
      ],
    },
    {
      id: "priority",
      question: "هل هناك أولوية في التسجيل حسب تاريخ التقديم؟",
      answer: ["لا، لا توجد أولوية في التسجيل حسب تاريخ تقديم الطلب."],
    },
    {
      id: "specializations",
      question: "ما التخصصات التي تقدمها الأكاديمية؟",
      answer: ["تتخصص الأكاديمية في قطاعي المياه والطاقة، ويمكنك الاطلاع على جميع البرامج وتفاصيلها في صفحة البرامج."],
      link: { page: "programs", label: "تصفح برامجنا" },
    },
    {
      id: "requirements",
      question: "ما شروط القبول؟",
      answer: ["يجب أن تنطبق على المتقدم جميع الشروط التالية:"],
      list: [
        "أن يكون سعودي الجنسية.",
        "ألا يتجاوز عمره 24 عامًا.",
        "ألا تقل نسبة الثانوية العامة عن 75%.",
        "ألا تقل نسبة كل من اختبار القدرات العامة والاختبار التحصيلي (المركز الوطني للقياس) عن 60%.",
        "ألا يكون قد حصل على دعم سابق من صندوق تنمية الموارد البشرية (هدف).",
        "ألا يكون مسجلًا في المؤسسة العامة للتأمينات الاجتماعية، وإن كان مسجلًا فعليه تقديم بيان بفترات الانقطاع عن العمل قبل البدء.",
        "اجتياز اختباري تحديد المستوى في اللغة الإنجليزية والرياضيات.",
        "اجتياز المقابلة الشخصية.",
        "اجتياز الفحص الطبي في أحد المراكز الطبية المعتمدة.",
        "تعبئة طلب التقديم الإلكتروني.",
      ],
    },
    {
      id: "non-saudi",
      question: "هل يُقبل غير السعوديين أو أبناء المواطنات السعوديات؟",
      answer: ["لا، التسجيل متاح للمواطنين السعوديين فقط."],
    },
    {
      id: "another-company",
      question: "إذا لم أُقبل بعد المقابلة لدى إحدى الشركات، هل يمكنني إجراء مقابلة مع شركة أخرى؟",
      answer: ["نعم، متى ما استوفيت متطلبات الشركة الراعية الأخرى."],
    },
    {
      id: "id-card",
      question: "متى أحصل على بطاقة المتدرب؟",
      answer: ["تُصرف بطاقة المتدرب من أول يوم لك في الأكاديمية."],
    },
    {
      id: "distance-learning",
      question: "هل يمكنني الدراسة عن بُعد؟",
      answer: ["لا، التدريب حضوري في مقر الأكاديمية، وتُستخدم بوابة التعلم الإلكتروني للجزء النظري من المقررات فقط."],
    },
    {
      id: "reapply",
      question: "إذا انسحبت، هل يمكنني التقديم مرة أخرى؟",
      answer: ["إذا سبق تسجيلك ضمن دعم صندوق تنمية الموارد البشرية (هدف) فلا يمكن تسجيلك مرة أخرى."],
    },
    {
      id: "no-response",
      question: "ماذا لو لم يصلني رد على طلبي؟",
      answer: [
        "إذا لم تصلك رسالة نصية أو مكالمة خلال أسبوعين من التقديم، فهذا يعني أن طلبك لم يُرشح لهذا البرنامج، وقد يُنظر فيه لبرامج أخرى تقدمها الأكاديمية.",
      ],
    },
  ],
};

export function getFaq(locale: Locale): FaqContent {
  return locale === "ar" ? ar : en;
}
