// ============================================================
// صفحة «انضم إلينا» (/careers و /en/careers) — شركة عبدالرحمن بن رضوان المشيقح للمحاماة وإدارة إجراءات الإفلاس
// النصوص كلها في COPY بالعربية والإنجليزية؛ اتجاه الصفحة يتبع اللغة.
// الألوان والأشكال من نظام تصميم الشركة (Design System) محصورةً في متغيرات --ds-* داخل الصفحة؛
// الخطوط خطوط الموقع نفسها. متجاوب جوال أولاً.
// الواجهة: خريطة المملكة المنقّطة (النقطة على مقر الشركة) وبجانبها العنوان؛ ثم المزايا بجانب النموذج.
// نموذج التقديم يسجّل الطلب في قسم «التوظيف» بمنصة المكتب (office.redwan.sa/intake/careers)، بلا أي مفتاح في الصفحة.
// ============================================================
import { useRef, useState } from "react";
import { Link } from "wouter";
import { useSEO } from "@/hooks/useSEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { localePath } from "@/lib/localePath";
import { useLanguage } from "@/contexts/LanguageContext";
import { FIRM_NAME_AR, FIRM_NAME_EN } from "@/lib/firmIdentity";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, AlertCircle, Loader2, Upload, Send } from "lucide-react";

const SUBMIT_ENDPOINT = "https://office.redwan.sa/intake/careers";

const MAX_CV_SIZE = 8 * 1024 * 1024; // 8 ميجابايت
const UPLOAD_TIMEOUT_MS = 90 * 1000; // 90 ثانية (رفع سيرة كبيرة على جوال بطيء + معالجة الخادم)
const ALLOWED_CV_EXT = [".pdf", ".doc", ".docx"];
// الأرقام العربية-الهندية (٤٫٢٥) تُقبل في المعدل وسنة التخرج
const toLatinDigits = (v: string) => v.trim().replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

// الجنسية تُحفظ في المنصة بالاسم العربي (العمود الأول) في الواجهتين
const NATIONALITIES: [string, string][] = [
  ["سعودي", "Saudi"], ["إماراتي", "Emirati"], ["بحريني", "Bahraini"], ["عُماني", "Omani"], ["قطري", "Qatari"], ["كويتي", "Kuwaiti"],
  ["أردني", "Jordanian"], ["باكستاني", "Pakistani"], ["تونسي", "Tunisian"], ["جزائري", "Algerian"], ["سوداني", "Sudanese"], ["سوري", "Syrian"],
  ["عراقي", "Iraqi"], ["فلسطيني", "Palestinian"], ["لبناني", "Lebanese"], ["ليبي", "Libyan"], ["مصري", "Egyptian"], ["مغربي", "Moroccan"],
  ["موريتاني", "Mauritanian"], ["هندي", "Indian"], ["يمني", "Yemeni"],
];
const OTHER = "other";
const GPA_SCALES = ["5", "4", "100"];

/** أمثلة الأرقام (05**** و+966****) تُعرض يسار-يمين داخل النص العربي وإلا انقلبت النجوم */
function withLtrNumbers(text: string) {
  return text.split(/(\+?\d+\*+)/).map((part, i) =>
    /^\+?\d+\*+$/.test(part) ? (
      <span key={i} dir="ltr" className="inline-block">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** الجوال: سعودي بصيغة 05xxxxxxxx، أو دولي برمز الدولة (+ أو 00) — يُرجع الصيغة المحفوظة أو null */
function normalizePhone(raw: string): string | null {
  let p = toLatinDigits(raw).replace(/[\s\-()]/g, "");
  if (p.startsWith("00")) p = "+" + p.slice(2);
  if (/^(\+?966)5\d{8}$/.test(p)) p = "0" + p.slice(p.length - 9);
  if (/^05\d{8}$/.test(p)) return p;
  if (/^\+[1-9]\d{7,14}$/.test(p)) return p;
  return null;
}

// قراءة الملف كـ Base64 (data URL)
function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("file-read-failed"));
    reader.readAsDataURL(file);
  });
}

const COPY = {
  ar: {
    seoTitle: "انضم إلينا | شركة عبدالرحمن بن رضوان المشيقح للمحاماة وإدارة إجراءات الإفلاس",
    seoDescription:
      "بوابة الانضمام إلى شركة عبدالرحمن بن رضوان المشيقح للمحاماة وإدارة إجراءات الإفلاس. قدّم بياناتك المهنية وسيرتك الذاتية للنظر فيها عند توفر فرصة مناسبة.",
    seoKeywords: "وظائف محاماة, توظيف محامين, انضم إلينا, وظائف بريدة, وظائف القصيم",
    eyebrow: "الفرص المهنية",
    headline: "مُستقبلك القانوني يبدأ من هُنا",
    joinTeam: `انضم إلى فريق ${FIRM_NAME_AR}`,
    intro:
      "نبحث دائماً عن الكفاءات القانونية الطموحة التي تشاركنا الالتزام بالتميّز والمهنية. إن كنت ترى في نفسك الإضافة، شاركنا بياناتك وسيرتك الذاتية وسنتواصل معك عند توفّر فرصة مناسبة.",
    whyTitle: "لماذا الانضمام إلينا؟",
    benefits: [
      { title: "بيئة عمل احترافية", desc: "مكتب منظّم يلتزم بأعلى المعايير المهنية والأخلاقية في ممارسة المحاماة." },
      { title: "تطوّر مهني مستمر", desc: "فرص حقيقية للنمو وصقل المهارات القانونية والترافع أمام مختلف الجهات." },
      { title: "فريق متخصّص", desc: "العمل ضمن فريق من المحامين والمستشارين في القضايا التجارية والإفلاس." },
      { title: "قضايا نوعية", desc: "التعامل مع قضايا متنوّعة وملفّات نوعية تثري الخبرة وتوسّع الأفق المهني." },
    ],
    learnMore: "تعرّف أكثر على الشركة",
    formTitle: "نموذج التقديم",
    requiredNoteBefore: "الحقول المعلَّمة بـ",
    requiredNoteAfter: "مطلوبة.",
    optional: "(اختياري)",
    fullName: "الاسم الكامل",
    fullNamePlaceholder: "اكتب اسمك الكامل",
    phone: "رقم الجوال",
    email: "البريد الإلكتروني",
    qualifications: "المؤهل العلمي",
    qualificationsPlaceholder: "اختر",
    degrees: ["بكالوريوس", "ماجستير", "دكتوراه", "دبلوم", "طالب — لم أتخرج بعد"],
    dob: "تاريخ الميلاد",
    dobPlaceholder: "اختر التاريخ",
    gradYear: "سنة التخرج",
    gradYearPlaceholder: "مثال: 2025",
    university: "الجامعة",
    universityPlaceholder: "اسم الجامعة",
    major: "التخصص",
    majorPlaceholder: "تخصصك",
    gpa: "المعدل",
    gpaPlaceholder: "مثال: 4.25",
    gpaScale: "المعدل من كم؟",
    gpaScalePlaceholder: "اختر",
    gpaScaleOption: (n: string) => `من ${n}`,
    nationality: "الجنسية",
    nationalityPlaceholder: "اختر",
    nationalityOther: "جنسية أخرى",
    nationalityOtherPlaceholder: "اكتب جنسيتك",
    aboutLead: "والآن، نودّ أن نتعرّف عليك بطريقتك.",
    aboutQuestion: "تخيّل أن سيرتك الذاتية لم تصلنا، وأن ما ستكتبه هنا هو فرصتك الوحيدة لنتعرّف عليك. ماذا تودّ أن تقول لنا؟",
    aboutPlaceholder: "هذه مساحتك. اكتب كما تحب، وبالقدر الذي تراه مناسباً…",
    aboutCount: (n: string) => `${n} حرفاً · دون حد أقصى`,
    cv: "السيرة الذاتية",
    cvChoose: "اضغط لاختيار ملف السيرة الذاتية",
    cvHint: "PDF أو Word، بحد أقصى 8 ميجابايت",
    cvChooseAnother: "اضغط لاختيار ملف آخر",
    submit: "إرسال الطلب",
    submitting: "جارٍ إرسال طلبك... قد يستغرق دقيقة",
    consent: "بإرسالك الطلب فإنك توافق على معالجة بياناتك لغرض التوظيف فقط.",
    successTitle: "تم استلام طلبك بنجاح",
    successText: "شكراً لاهتمامك بالانضمام إلى فريقنا. سنراجع طلبك ونتواصل معك قريباً عند توفّر فرصة مناسبة.",
    partialTitle: "تم استلام طلبك",
    partialText: "تم استلام طلبك بنجاح، لكن تعذّر إرفاق السيرة الذاتية. سنتواصل معك لاستلامها.",
    anotherApplication: "تقديم طلب آخر",
    backHome: "العودة للرئيسية",
    errors: {
      fileType: "صيغة الملف غير مدعومة. يُقبل PDF أو Word فقط.",
      fileSize: "حجم السيرة الذاتية كبير (الحد الأقصى 8 ميجابايت). يرجى ضغط الملف وإعادة المحاولة.",
      nameRequired: "يرجى إدخال الاسم الكامل.",
      phoneRequired: "يرجى إدخال رقم الجوال.",
      phoneInvalid: "رقم الجوال غير صحيح. أدخله مباشرة مثل: 05******** أو برمز الدولة مثل: +966*********",
      phoneHint: "يمكن إدخال الرقم مباشرة مثل: 05******** أو إدخاله برمز الدولة مثل: +966*********",
      universityRequired: "يرجى كتابة اسم الجامعة.",
      nationalityRequired: "يرجى اختيار الجنسية.",
      gpaRequired: "يرجى كتابة المعدل.",
      gpaScaleRequired: "يرجى اختيار المعدل من كم: 5 أو 4 أو 100.",
      gpaInvalid: (n: string) => `المعدل غير صحيح. يرجى كتابته من ${n}.`,
      gradYearInvalid: "سنة التخرج غير صحيحة (مثال: 2025).",
      submitFailed: "تعذّر إرسال الطلب حالياً، يرجى المحاولة لاحقاً.",
      timeout:
        "استغرق الإرسال وقتاً طويلاً. قد يكون الاتصال بطيئاً أو ملف السيرة كبيراً — جرّب ضغط الملف أو إعادة المحاولة على اتصال أفضل.",
      network: "فشل الاتصال. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.",
    },
  },
  en: {
    seoTitle: "Careers | Abdulrahman bin Redwan Al-Moshiqeh Law Firm and Bankruptcy Procedures Management",
    seoDescription:
      "Join Abdulrahman bin Redwan Al-Moshiqeh Law Firm and Bankruptcy Procedures Management. Submit your professional details and CV to be considered when a suitable opportunity arises.",
    seoKeywords: "law firm careers Saudi Arabia, lawyer jobs, trainee lawyer, legal careers, join our team",
    eyebrow: "Careers",
    headline: "Your legal future starts here",
    joinTeam: `Join the team at ${FIRM_NAME_EN}`,
    intro:
      "We are always looking for ambitious legal talent who share our commitment to excellence and professionalism. If you believe you can add value, share your details and CV and we will contact you when a suitable opportunity arises.",
    whyTitle: "Why join us?",
    benefits: [
      { title: "A professional environment", desc: "An organized firm that holds itself to the highest professional and ethical standards of legal practice." },
      { title: "Continuous growth", desc: "Real opportunities to grow, sharpen your legal skills and appear before a wide range of courts and authorities." },
      { title: "A specialized team", desc: "Work alongside lawyers and advisers who focus on commercial and bankruptcy matters." },
      { title: "Substantive cases", desc: "A varied caseload of significant matters that deepens your experience and broadens your perspective." },
    ],
    learnMore: "Learn more about the firm",
    formTitle: "Application form",
    requiredNoteBefore: "Fields marked",
    requiredNoteAfter: "are required.",
    optional: "(optional)",
    fullName: "Full name",
    fullNamePlaceholder: "Enter your full name",
    phone: "Mobile number",
    email: "Email",
    qualifications: "Degree",
    qualificationsPlaceholder: "Select",
    degrees: ["Bachelor's", "Master's", "PhD", "Diploma", "Student — not graduated yet"],
    dob: "Date of birth",
    dobPlaceholder: "Select date",
    gradYear: "Graduation year",
    gradYearPlaceholder: "e.g. 2025",
    university: "University",
    universityPlaceholder: "University name",
    major: "Major",
    majorPlaceholder: "Your major",
    gpa: "GPA",
    gpaPlaceholder: "e.g. 4.25",
    gpaScale: "GPA scale",
    gpaScalePlaceholder: "Select",
    gpaScaleOption: (n: string) => `Out of ${n}`,
    nationality: "Nationality",
    nationalityPlaceholder: "Select",
    nationalityOther: "Other",
    nationalityOtherPlaceholder: "Enter your nationality",
    aboutLead: "Now, we'd like to get to know you — your way.",
    aboutQuestion: "Imagine your CV never reached us, and what you write here is your only chance to introduce yourself. What would you like to tell us?",
    aboutPlaceholder: "This is your space. Write as you like, as much as you see fit…",
    aboutCount: (n: string) => `${n} characters · no limit`,
    cv: "CV",
    cvChoose: "Click to choose your CV file",
    cvHint: "PDF or Word, up to 8 MB",
    cvChooseAnother: "Click to choose another file",
    submit: "Submit application",
    submitting: "Sending your application… this may take a minute",
    consent: "By submitting, you agree to the processing of your data for recruitment purposes only.",
    successTitle: "Application received",
    successText: "Thank you for your interest in joining our team. We will review your application and contact you when a suitable opportunity arises.",
    partialTitle: "Application received",
    partialText: "Your application was received, but your CV could not be attached. We will contact you to collect it.",
    anotherApplication: "Submit another application",
    backHome: "Back to home",
    errors: {
      fileType: "Unsupported file type. Only PDF or Word files are accepted.",
      fileSize: "Your CV is too large (maximum 8 MB). Please compress the file and try again.",
      nameRequired: "Please enter your full name.",
      phoneRequired: "Please enter your mobile number.",
      phoneInvalid: "Invalid mobile number. Enter it directly, e.g. 05********, or with the country code, e.g. +966*********",
      phoneHint: "Enter your number directly, e.g. 05********, or with the country code, e.g. +966*********",
      universityRequired: "Please enter your university.",
      nationalityRequired: "Please select your nationality.",
      gpaRequired: "Please enter your GPA.",
      gpaScaleRequired: "Please select your GPA scale: 5, 4 or 100.",
      gpaInvalid: (n: string) => `Invalid GPA. Please enter it out of ${n}.`,
      gradYearInvalid: "Invalid graduation year (e.g. 2025).",
      submitFailed: "Your application could not be sent right now. Please try again later.",
      timeout:
        "Sending took too long. Your connection may be slow or your CV file large — try compressing the file or retrying on a better connection.",
      network: "Connection failed. Check your internet connection and try again.",
    },
  },
} as const;

export default function Careers() {
  const { lang } = useLanguage();
  const isEnglish = lang === "en";
  const c = isEnglish ? COPY.en : COPY.ar;
  const dir = isEnglish ? "ltr" : "rtl";
  const lp = (p: string) => localePath(p, lang);
  useSEO({
    title: c.seoTitle,
    description: c.seoDescription,
    keywords: c.seoKeywords,
    canonical: "/careers",
  });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [dob, setDob] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [university, setUniversity] = useState("");
  const [major, setMajor] = useState("");
  const [gpa, setGpa] = useState("");
  const [gpaScale, setGpaScale] = useState("");
  const [nationality, setNationality] = useState("");
  const [otherNationality, setOtherNationality] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [cvFile, setCvFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [cvWarning, setCvWarning] = useState(false); // الطلب حُفظ لكن تعذّر إرفاق السيرة

  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setCvFile(null);
      return;
    }
    const lower = file.name.toLowerCase();
    const okExt = ALLOWED_CV_EXT.some((ext) => lower.endsWith(ext));
    if (!okExt) {
      setError(c.errors.fileType);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setCvFile(null);
      return;
    }
    if (file.size > MAX_CV_SIZE) {
      setError(c.errors.fileSize);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setCvFile(null);
      return;
    }
    setCvFile(file);
  }

  function resetForm() {
    setFullName("");
    setPhone("");
    setEmail("");
    setQualifications("");
    setDob("");
    setGradYear("");
    setUniversity("");
    setMajor("");
    setGpa("");
    setGpaScale("");
    setNationality("");
    setOtherNationality("");
    setAboutMe("");
    setWebsite("");
    setCvFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCvWarning(false);

    const cleanName = fullName.trim();
    const cleanPhone = normalizePhone(phone);

    if (!cleanName) {
      setError(c.errors.nameRequired);
      return;
    }
    if (!cleanPhone) {
      setError(phone.trim() ? c.errors.phoneInvalid : c.errors.phoneRequired);
      return;
    }
    const cleanNationality = (nationality === OTHER ? otherNationality : nationality).trim();
    if (!cleanNationality) {
      setError(c.errors.nationalityRequired);
      return;
    }
    if (!university.trim()) {
      setError(c.errors.universityRequired);
      return;
    }
    const gpaNum = Number(toLatinDigits(gpa).replace(/[٫,]/g, "."));
    if (!gpa.trim()) {
      setError(c.errors.gpaRequired);
      return;
    }
    if (!gpaScale) {
      setError(c.errors.gpaScaleRequired);
      return;
    }
    if (!Number.isFinite(gpaNum) || gpaNum < 0 || gpaNum > Number(gpaScale)) {
      setError(c.errors.gpaInvalid(gpaScale));
      return;
    }
    const gradNum = Number(toLatinDigits(gradYear));
    if (gradYear.trim() && (!Number.isInteger(gradNum) || gradNum < 1960 || gradNum > 2040)) {
      setError(c.errors.gradYearInvalid);
      return;
    }
    if (cvFile && cvFile.size > MAX_CV_SIZE) {
      setError(c.errors.fileSize);
      return;
    }

    setLoading(true);

    try {
      const payload: Record<string, string> = {
        full_name: cleanName,
        phone: cleanPhone,
        email: email.trim(),
        qualifications: qualifications.trim(),
        university: university.trim(),
        major: major.trim(),
        gpa: String(gpaNum),
        gpa_scale: gpaScale,
        nationality: cleanNationality,
        graduation_year: gradYear.trim() ? String(gradNum) : "",
        date_of_birth: dob,
        about_me: aboutMe.trim(),
        website: website, // honeypot — يبقى فارغاً للمستخدم الحقيقي
      };

      if (cvFile) {
        const dataUrl = await readFileAsDataURL(cvFile);
        payload.cv_base64 = dataUrl;
        payload.cv_name = cvFile.name;
      }

      // مهلة قصوى للطلب عبر AbortController (تكفي لرفع 8MB على جوال بطيء)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);

      let res: Response;
      try {
        res = await fetch(SUBMIT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }

      const data = await res.json().catch(() => ({}));

      if (data && data.success === true) {
        // نجاح-جزئي: الطلب حُفظ لكن تعذّر إرفاق السيرة
        setCvWarning(data.cv_warning === true);
        setSuccess(true);
        resetForm();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // رسائل الخادم بالعربية؛ في الصفحة الإنجليزية تظهر رسالة عامة بالإنجليزية
        setError((!isEnglish && data && data.error) || c.errors.submitFailed);
      }
    } catch (err) {
      console.error(err);
      if (err instanceof DOMException && err.name === "AbortError") {
setError(c.errors.timeout);
      } else {
        setError(c.errors.network);
      }
    } finally {
      setLoading(false);
    }
  }

  // ألوان نظام تصميم الشركة (Al-Mushaiqeh Law Design System) — محصورة في هذه الصفحة
  const ds = {
    "--ds-ink": "#131C30",
    "--ds-ink-900": "#0B1220",
    "--ds-body": "#2A3342",
    "--ds-muted": "#6B7589",
    "--ds-gold": "#C9A982",
    "--ds-gold-text": "#8C6E47",
    "--ds-gold-soft": "#F4E9DD",
    "--ds-cream": "#FAF6EE",
    "--ds-sand": "#F7EFE8",
    "--ds-line": "#E7DACD",
    "--ds-line-strong": "#D8C6B4",
  } as React.CSSProperties;

  const fieldClass =
    "h-12 rounded-lg border-[1.5px] border-[var(--ds-line-strong)] bg-white text-base text-[var(--ds-ink)] shadow-none placeholder:text-[var(--ds-muted)]/70 focus-visible:border-[var(--ds-gold)] focus-visible:ring-[3px] focus-visible:ring-[var(--ds-gold)]/35";
  const labelClass = "font-heading text-sm font-semibold text-[var(--ds-ink)]";
  const required = <span className="text-[var(--ds-gold-text)]">*</span>;
  const optional = <span className="font-body text-xs font-normal text-[var(--ds-muted)]">{c.optional}</span>;
  const diamond = "inline-block h-2 w-2 shrink-0 rotate-45 bg-[var(--ds-gold)]";

  return (
    <div style={ds} dir={dir} lang={isEnglish ? "en" : "ar"} className="bg-[var(--ds-cream)] text-[var(--ds-body)]">
      {/* ===================== Hero ===================== */}
      <section className="relative isolate overflow-hidden border-b border-[var(--ds-line)] pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="container mx-auto px-5 md:px-4 lg:px-8">
          {/* الخريطة المنقّطة — النقطة المميزة على مقر الشركة. على الجوال فوق النص،
              وعلى الشاشات العريضة في الجهة المقابلة للعنوان */}
          <img
            src="/images/careers-map-1100.webp"
            srcSet="/images/careers-map-640.webp 640w, /images/careers-map-1100.webp 1100w"
            sizes="(max-width: 1023px) 80vw, 46vw"
            alt=""
            width={1100}
            height={881}
            loading="eager"
            decoding="async"
            className="pointer-events-none mx-auto -mt-4 mb-6 block w-[82%] max-w-[380px] lg:absolute lg:end-[3%] lg:top-1/2 lg:m-0 lg:w-[44vw] lg:max-w-[660px] lg:-translate-y-1/2"
          />
          <div className="max-w-xl lg:max-w-[46%]">
            <p className="flex items-center gap-3 font-body text-sm font-semibold text-[var(--ds-gold-text)]">
              <span aria-hidden="true" className={diamond} />
              {c.eyebrow}
            </p>
            <h1 className="mt-6 font-heading text-[2.4rem] font-bold leading-[1.3] text-[var(--ds-ink)] md:text-6xl md:leading-[1.25]">
              {c.headline}
            </h1>
            <div aria-hidden="true" className="mt-7 flex max-w-xs items-center gap-3">
              <span className="h-px flex-1 bg-[var(--ds-gold)]/70" />
              <span className={diamond} />
              <span className="h-px flex-1 bg-[var(--ds-gold)]/70" />
            </div>
            <p className="mt-7 font-heading text-lg font-semibold leading-relaxed text-[var(--ds-ink)] md:text-xl">
              {c.joinTeam}
            </p>
            <p className="mt-4 font-body text-base leading-[1.85] text-[var(--ds-muted)] md:text-lg">
              {c.intro}
            </p>
          </div>
        </div>
      </section>

      {/* ===================== نموذج التقديم ===================== */}
      <section className="bg-[var(--ds-sand)] py-16 md:py-24">
        <div className="container mx-auto max-w-3xl px-5 md:px-4 lg:px-8">
          {/* نموذج التقديم */}
          <div>
            <div className="rounded-xl border border-[var(--ds-line)] bg-white p-6 shadow-[0_6px_18px_-6px_rgba(24,20,12,0.14),0_2px_6px_-2px_rgba(24,20,12,0.08)] md:p-10">
              {success ? (
                <div className="py-8 text-center" role="status">
                  <div
                    className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full ${cvWarning ? "bg-[#F6EDDB]" : "bg-[#E7F0EA]"}`}
                  >
                    {cvWarning ? (
                      <AlertCircle className="h-7 w-7 text-[#9C7320]" />
                    ) : (
                      <CheckCircle2 className="h-7 w-7 text-[#2F6E4F]" />
                    )}
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-[var(--ds-ink)]">
                    {cvWarning ? c.partialTitle : c.successTitle}
                  </h2>
                  <p className="mx-auto mt-3 max-w-md font-body leading-[1.85] text-[var(--ds-muted)]">
                    {cvWarning ? c.partialText : c.successText}
                  </p>
                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <Button
                      onClick={() => setSuccess(false)}
                      className="h-12 rounded-lg bg-[var(--ds-ink)] px-6 font-heading text-white hover:bg-[var(--ds-ink-900)]"
                    >
                      {c.anotherApplication}
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="h-12 rounded-lg border-[1.5px] border-[var(--ds-line-strong)] px-6 font-heading text-[var(--ds-ink)] hover:bg-[var(--ds-sand)]"
                    >
                      <Link href={lp("/")}>{c.backHome}</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="font-heading text-2xl font-bold text-[var(--ds-ink)]">{c.formTitle}</h2>
                  <p className="mt-2 font-body text-sm text-[var(--ds-muted)]">{c.requiredNoteBefore} {required} {c.requiredNoteAfter}</p>

                  <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    {error && (
                      <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#9B3B36]/25 bg-[#F4E2E0] p-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#9B3B36]" />
                        <p className="font-body text-sm text-[#7d2f2b]">{withLtrNumbers(error)}</p>
                      </div>
                    )}

                    {/* الاسم الكامل */}
                    <div className="space-y-2">
                      <Label htmlFor="full_name" className={labelClass}>
                        {c.fullName} {required}
                      </Label>
                      <Input
                        id="full_name"
                        name="full_name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={c.fullNamePlaceholder}
                        className={fieldClass}
                        autoComplete="name"
                        required
                      />
                    </div>

                    {/* الجوال + البريد */}
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="phone" className={labelClass}>
                          {c.phone} {required}
                        </Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          value={phone}
                          onChange={(e) => {
                            const v = toLatinDigits(e.target.value).replace(/[^\d+]/g, "");
                            setPhone((v.startsWith("+") ? "+" : "") + v.replace(/\+/g, "").slice(0, 15));
                          }}
                          placeholder="05xxxxxxxx"
                          dir="ltr"
                          className={`${fieldClass} text-left`}
                          autoComplete="tel"
                          required
                        />
                        <p className="font-body text-xs text-[var(--ds-muted)]">{withLtrNumbers(c.errors.phoneHint)}</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className={labelClass}>
                          {c.email} {optional}
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          dir="ltr"
                          className={`${fieldClass} text-left`}
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    {/* الجنسية + المؤهل */}
                    <div className="grid grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="nationality" className={labelClass}>
                          {c.nationality} {required}
                        </Label>
                        <div className="relative">
                        <select
                          id="nationality"
                          name="nationality"
                          value={nationality}
                          onChange={(e) => setNationality(e.target.value)}
                          className={`${fieldClass} w-full appearance-none border-solid pe-9 ps-3 outline-none ${nationality ? "" : "text-[var(--ds-muted)]"}`}
                          required
                        >
                          <option value="">{c.nationalityPlaceholder}</option>
                          {NATIONALITIES.map(([ar, en]) => (
                            <option key={ar} value={ar} className="text-[var(--ds-ink)]">
                              {isEnglish ? en : ar}
                            </option>
                          ))}
                          <option value={OTHER} className="text-[var(--ds-ink)]">
                            {c.nationalityOther}
                          </option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ds-muted)]" />
                        </div>
                        {nationality === OTHER && (
                          <Input
                            id="nationality_other"
                            name="nationality_other"
                            aria-label={c.nationalityOtherPlaceholder}
                            value={otherNationality}
                            onChange={(e) => setOtherNationality(e.target.value)}
                            placeholder={c.nationalityOtherPlaceholder}
                            className={fieldClass}
                            maxLength={60}
                            required
                          />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="qualifications" className={labelClass}>
                          {c.qualifications}
                        </Label>
                        <div className="relative">
                        <select
                          id="qualifications"
                          name="qualifications"
                          value={qualifications}
                          onChange={(e) => setQualifications(e.target.value)}
                          className={`${fieldClass} w-full appearance-none border-solid pe-9 ps-3 outline-none ${qualifications ? "" : "text-[var(--ds-muted)]"}`}
                        >
                          <option value="">{c.qualificationsPlaceholder}</option>
                          {c.degrees.map((d) => (
                            <option key={d} value={d} className="text-[var(--ds-ink)]">
                              {d}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ds-muted)]" />
                        </div>
                      </div>
                    </div>

                    {/* تاريخ الميلاد + سنة التخرج */}
                    <div className="grid grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="dob" className={labelClass}>
                          {c.dob}
                        </Label>
                        <div className="relative">
                        <Input
                          id="dob"
                          name="dob"
                          type="date"
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          min="1950-01-01"
                          max={new Date().toISOString().slice(0, 10)}
                          dir="ltr"
                          // كروم يرسم قالب «يوم/شهر/سنة» العربي مقلوب الحروف، وسفاري الآيفون يتركه فارغاً —
                          // فيُخفى القالب ما دام الحقل فارغاً ويظهر بدله نص «اختر التاريخ»
                          className={`${fieldClass} text-left ${dob ? "" : "text-transparent [&::-webkit-datetime-edit]:text-transparent"}`}
                          autoComplete="bday"
                        />
                        {!dob && (
                          // في العربية تقع أيقونة التقويم في الجهة نفسها، فيبدأ النص بعدها
                          <span className="pointer-events-none absolute inset-y-0 start-4 flex items-center font-body text-base text-[var(--ds-muted)]/70 rtl:start-11">
                            {c.dobPlaceholder}
                          </span>
                        )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="grad_year" className={labelClass}>
                          {c.gradYear}
                        </Label>
                        <Input
                          id="grad_year"
                          name="grad_year"
                          inputMode="numeric"
                          value={gradYear}
                          onChange={(e) => setGradYear(e.target.value.replace(/[^\d٠-٩]/g, "").slice(0, 4))}
                          placeholder={c.gradYearPlaceholder}
                          className={fieldClass}
                        />
                      </div>
                    </div>

                    {/* الجامعة + التخصص */}
                    <div className="grid grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="university" className={labelClass}>
                          {c.university} {required}
                        </Label>
                        <Input
                          id="university"
                          name="university"
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder={c.universityPlaceholder}
                          className={fieldClass}
                          maxLength={200}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="major" className={labelClass}>
                          {c.major}
                        </Label>
                        <Input
                          id="major"
                          name="major"
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          placeholder={c.majorPlaceholder}
                          className={fieldClass}
                          maxLength={200}
                        />
                      </div>
                    </div>

                    {/* المعدل + من كم */}
                    <div className="grid grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="gpa" className={labelClass}>
                          {c.gpa} {required}
                        </Label>
                        <Input
                          id="gpa"
                          name="gpa"
                          inputMode="decimal"
                          value={gpa}
                          onChange={(e) => setGpa(e.target.value.replace(/[^\d٠-٩.,٫]/g, "").slice(0, 5))}
                          placeholder={c.gpaPlaceholder}
                          className={fieldClass}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gpa_scale" className={labelClass}>
                          {c.gpaScale} {required}
                        </Label>
                        <div className="relative">
                        <select
                          id="gpa_scale"
                          name="gpa_scale"
                          value={gpaScale}
                          onChange={(e) => setGpaScale(e.target.value)}
                          className={`${fieldClass} w-full appearance-none border-solid pe-9 ps-3 outline-none ${gpaScale ? "" : "text-[var(--ds-muted)]"}`}
                          required
                        >
                          <option value="">{c.gpaScalePlaceholder}</option>
                          {GPA_SCALES.map((n) => (
                            <option key={n} value={n} className="text-[var(--ds-ink)]">
                              {c.gpaScaleOption(n)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ds-muted)]" />
                        </div>
                      </div>
                    </div>

                    {/* بطريقتك — نص حر بلا حد */}
                    <div className="space-y-3 border-t border-[var(--ds-line)] pt-8">
                      <p className="font-heading text-base font-bold text-[var(--ds-ink)]">{c.aboutLead}</p>
                      <Label htmlFor="about_me" className="block font-heading text-lg font-bold leading-relaxed text-[var(--ds-ink)]">
                        {c.aboutQuestion}
                      </Label>
                      <Textarea
                        id="about_me"
                        name="about_me"
                        value={aboutMe}
                        onChange={(e) => setAboutMe(e.target.value)}
                        placeholder={c.aboutPlaceholder}
                        className={`${fieldClass} h-auto min-h-48 resize-y py-3 leading-relaxed`}
                      />
                      <p className="font-body text-xs text-[var(--ds-muted)]">
                        {c.aboutCount(aboutMe.trim().length.toLocaleString(isEnglish ? "en-US" : "ar-SA-u-nu-latn"))}
                      </p>
                    </div>

                    {/* السيرة الذاتية */}
                    <div className="space-y-2">
                      <Label htmlFor="cv" className={labelClass}>
                        {c.cv} {optional}
                      </Label>
                      <label
                        htmlFor="cv"
                        className={`flex min-h-24 cursor-pointer items-center gap-4 rounded-lg border-[1.5px] border-dashed px-5 py-5 transition-colors focus-within:border-[var(--ds-gold)] hover:border-[var(--ds-gold)] ${
                          cvFile
                            ? "border-[var(--ds-gold)] bg-[var(--ds-gold-soft)]"
                            : "border-[var(--ds-line-strong)] bg-[var(--ds-cream)]"
                        }`}
                      >
                        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--ds-ink)]">
                          {cvFile ? (
                            <CheckCircle2 className="h-5 w-5 text-[var(--ds-gold)]" />
                          ) : (
                            <Upload className="h-5 w-5 text-[var(--ds-gold)]" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-heading text-sm font-semibold text-[var(--ds-ink)]">
                            {cvFile ? cvFile.name : c.cvChoose}
                          </span>
                          <span className="mt-0.5 block font-body text-xs text-[var(--ds-muted)]">
                            {cvFile ? c.cvChooseAnother : c.cvHint}
                          </span>
                        </span>
                      </label>
                      <input
                        ref={fileInputRef}
                        id="cv"
                        name="cv"
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </div>

                    {/* honeypot — مخفي عن المستخدم بصرياً */}
                    <div aria-hidden="true" className="hidden">
                      <label htmlFor="website">لا تملأ هذا الحقل</label>
                      <input
                        id="website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="h-14 w-full rounded-lg bg-[var(--ds-ink)] font-heading text-base font-bold text-white transition-transform hover:bg-[var(--ds-ink-900)] active:translate-y-px"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="me-2 h-5 w-5 animate-spin" />
                            {c.submitting}
                          </>
                        ) : (
                          <>
                            {c.submit}
                            <Send className="ms-2 h-4 w-4 text-[var(--ds-gold)]" />
                          </>
                        )}
                      </Button>
                      <p className="mt-4 text-center font-body text-xs leading-relaxed text-[var(--ds-muted)]">
                        {c.consent}
                      </p>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
