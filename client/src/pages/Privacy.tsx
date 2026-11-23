import { Link } from "wouter";
import { useScrollAnimation, getFadeStyle } from "@/hooks/useScrollAnimation";
import SEOHead from "@/components/SEOHead";
import { useTranslation } from "@/hooks/useTranslation";
import { localePath } from "@/lib/localePath";

export default function Privacy() {
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation({ threshold: 0.05 });
  const { lang, isRTL } = useTranslation();
  const lp = (p: string) => localePath(p, lang);

  const content = lang === "ar" ? {
    seoTitle: "سياسة الخصوصية",
    seoDesc: "سياسة الخصوصية وحماية البيانات الشخصية لشركة عبدالرحمن بن رضوان المشيقح للمحاماة وإدارة إجراءات الإفلاس",
    seoKeywords: ["سياسة الخصوصية", "حماية البيانات", "شركة محاماة سعودية"],
    home: "الرئيسية",
    pageTitle: "سياسة الخصوصية",
    subtitle: "التزامنا بحماية خصوصيتك وبياناتك الشخصية",
    sections: [
      {
        title: "مقدمة",
        content: `تلتزم شركة عبدالرحمن بن رضوان المشيقح للمحاماة وإدارة إجراءات الإفلاس ("الشركة") بحماية خصوصية مستخدمي موقعها الإلكتروني وعملائها. توضح هذه السياسة كيفية جمع واستخدام وحماية المعلومات الشخصية التي تقدمها لنا.`,
        extra: "توضح هذه السياسة ممارسات معالجة البيانات، ولا يُعد مجرد تصفح الموقع موافقة على قياس إعلانات ميتا؛ إذ يُطلب له اختيار منفصل. نحتفظ بالحق في تحديث هذه السياسة من وقت لآخر.",
      },
      {
        title: "المعلومات التي نجمعها",
        content: "قد نجمع الأنواع التالية من المعلومات:",
        list: [
          "المعلومات الشخصية: الاسم، رقم الهاتف، البريد الإلكتروني عند تعبئة نموذج التواصل أو طلب استشارة.",
          "معلومات القضية: التفاصيل التي تقدمها بخصوص قضيتك أو استفسارك القانوني.",
          "معلومات تقنية: عنوان IP، نوع المتصفح، الصفحات المزارة، لأغراض تحسين تجربة المستخدم.",
          "ملفات تعريف الارتباط (Cookies): لتحسين أداء الموقع وتجربة التصفح.",
        ],
      },
      {
        title: "كيف نستخدم معلوماتك",
        content: "نستخدم المعلومات المجمعة للأغراض التالية:",
        list: [
          "التواصل معك بشأن استفساراتك أو طلبات الاستشارة.",
          "تقديم الخدمات القانونية المطلوبة.",
          "تحسين موقعنا الإلكتروني وخدماتنا.",
          "الامتثال للمتطلبات القانونية والتنظيمية.",
          "إرسال تحديثات قانونية ذات صلة (بموافقتك المسبقة).",
        ],
      },
      {
        title: "حماية المعلومات",
        content: "نتخذ إجراءات أمنية مناسبة لحماية معلوماتك الشخصية من الوصول غير المصرح به أو التعديل أو الإفصاح أو الإتلاف. تشمل هذه الإجراءات:",
        list: [
          "تشفير البيانات المنقولة عبر بروتوكول SSL/TLS.",
          "تقييد الوصول إلى المعلومات الشخصية على الموظفين المصرح لهم فقط.",
          "الالتزام بالسرية المهنية وفقاً لنظام المحاماة السعودي.",
          "المراجعة الدورية لإجراءات الأمان والخصوصية.",
        ],
      },
      {
        title: "معالجة نموذجي التواصل وحجز المواعيد",
        content: "عند إرسال نموذج التواصل أو حجز موعد، تُحفظ البيانات التي أدخلتها في أنظمة الشركة الداخلية المستضافة لدى مزود حوسبة سحابية داخل المملكة العربية السعودية، ولا يطّلع عليها إلا المختصون في الشركة للرد على طلبك.",
        list: [
          "تشمل البيانات: الاسم ورقم الجوال والبريد الإلكتروني ونوع الخدمة ونص الاستفسار أو ملاحظات الموعد.",
          "تُرسل رسالة تأكيد الحجز عبر مزود رسائل نصية مرخّص.",
          "تُنشأ المواعيد عن بُعد في تقويم الشركة على Google Workspace، ويُرسل رابط الاجتماع (Google Meet) إلى جوالك.",
          "يقتصر استخدام البيانات على استلام الاستفسار والتواصل مع صاحبه وتقديم الخدمة المطلوبة.",
          "لا تُرسل حقول النموذج الشخصية إلى Google Analytics ضمن أحداث القياس في الموقع.",
        ],
        extra: "يُفضّل عدم إدراج معلومات شديدة الحساسية أو مستندات القضية داخل نموذج التواصل العام؛ ويمكن ترتيب قناة تبادل مناسبة بعد التواصل الأولي.",
      },
      {
        title: "السرية المهنية",
        content: "بالإضافة إلى سياسة الخصوصية هذه، تلتزم الشركة بالسرية المهنية المنصوص عليها في نظام المحاماة السعودي. جميع المعلومات المتعلقة بقضايا العملاء تخضع لحماية السرية المهنية المطلقة، ولا يتم الإفصاح عنها إلا بموافقة العميل أو بأمر قضائي.",
      },
      {
        title: "التحليلات وقياس الأداء (Google Analytics)",
        content: "نستخدم خدمة Google Analytics لتحليل حركة الزوار على الموقع وفهم كيفية استخدامه. تجمع هذه الخدمة بيانات مجهولة الهوية تشمل:",
        list: [
          "الصفحات المزارة ومدة الزيارة.",
          "نوع الجهاز والمتصفح ونظام التشغيل.",
          "الموقع الجغرافي التقريبي (على مستوى المدينة).",
          "مصدر الزيارة (محرك بحث، رابط مباشر، إعلان).",
        ],
        extra: "تُعالج هذه البيانات بواسطة Google وفقاً لسياسة الخصوصية الخاصة بها. يمكنك منع جمع هذه البيانات عبر تثبيت إضافة Google Analytics Opt-out Browser Add-on.",
      },
      {
        title: "قياس إعلانات ميتا — بموافقة اختيارية",
        content: "لا نحمّل Meta Pixel قبل موافقتك المنفصلة. بعد الموافقة، نقيس زيارات صفحات عامة محددة ونجاح إرسال نموذج التواصل أو حجز موعد. لا نستخدمه في بوابات الدائنين أو صفحات القضايا أو التقارير أو صفحة تأكيد الحجز.",
        list: [
          "قد تستقبل ميتا عنوان IP ومعلومات الجهاز والمتصفح ومعرّفات ملفات الارتباط وعناوين الصفحات العامة ومصدر الزيارة. هذه البيانات ليست مجهولة الهوية بالضرورة، وقد تعالجها ميتا خارج المملكة وفق سياستها.",
          "لا نرسل إلى ميتا أسماء العملاء أو هواتفهم أو بريدهم الإلكتروني أو نص الاستفسار أو نوع الخدمة أو أرقام القضايا أو مبالغ المطالبات. المطابقة التلقائية لبيانات العملاء معطّلة.",
          "إرسال نموذج ناجح يُقاس كطلب تواصل، والحجز المؤكد يُقاس كحجز موعد؛ ولا يعني أي منهما أن صاحبه أصبح عميلاً متعاقداً. الضغط على واتساب أو الهاتف ليس تحويلاً مؤكداً في هذا القياس.",
          "الموافقة اختيارية، ويمكن رفضها دون التأثير على إرسال الطلب أو الحجز. يُحفظ اختيارك محلياً لمدة تصل إلى 180 يوماً.",
        ],
        extra: "يمكن تعديل الاختيار أو سحب الموافقة من «تفضيلات قياس إعلانات ميتا» أسفل الصفحة. يؤدي السحب إلى إيقاف الإرسال اللاحق وحذف ملفات الارتباط الإعلانية التي أنشأها هذا التكامل؛ ولا يحذف بأثر رجعي ما استقبلته ميتا سابقاً. لا يغيّر هذا الخيار إعدادات قياس Google الموضحة أعلاه.",
      },
      {
        title: "ملفات تعريف الارتباط (Cookies)",
        content: "يستخدم موقعنا ملفات تعريف الارتباط للأغراض التالية:",
        list: [
          "ملفات ضرورية: لضمان عمل الموقع بشكل صحيح.",
          "ملفات تحليلية (Google Analytics): لفهم كيفية استخدام الزوار للموقع.",
          "ملفات إعلانية (Google Ads): لقياس أداء الإعلانات وتحسين استهدافها.",
          "ملفات ميتا الإعلانية: لا تُستخدم بواسطة هذا التكامل إلا بعد الموافقة الاختيارية المنفصلة.",
        ],
        extra: "يمكنك التحكم في ملفات تعريف الارتباط أو تعطيلها من إعدادات المتصفح الخاص بك. قد يؤثر تعطيل بعض الملفات على تجربة استخدامك للموقع.",
      },
      {
        title: "مشاركة المعلومات مع أطراف ثالثة",
        content: "لا نبيع أو نؤجر معلوماتك الشخصية لأي طرف ثالث. قد نشارك المعلومات فقط في الحالات التالية:",
        list: [
          "بموافقتك الصريحة.",
          "للامتثال لأمر قضائي أو متطلب قانوني.",
          "مع مزودي الاستضافة والرسائل النصية وGoogle Workspace في حدود تشغيل نموذج التواصل وحجز المواعيد.",
          "مع Google لأغراض تحليل استخدام الموقع وقياس أداء الإعلانات، دون إرسال حقول نموذج التواصل الشخصية ضمن أحداث القياس.",
        ],
      },
      {
        title: "حقوقك",
        content: "وفقاً لنظام حماية البيانات الشخصية السعودي، يحق لك:",
        list: [
          "الاطلاع على بياناتك الشخصية المحفوظة لدينا.",
          "طلب تصحيح أو تحديث بياناتك.",
          "طلب حذف بياناتك (مع مراعاة الالتزامات القانونية).",
          "الاعتراض على معالجة بياناتك لأغراض تسويقية.",
          "سحب موافقتك في أي وقت.",
        ],
      },
      {
        title: "التواصل معنا",
        content: "لأي استفسارات أو طلبات تتعلق بسياسة الخصوصية أو بياناتك الشخصية، يرجى التواصل معنا عبر:",
        contact: true,
      },
    ],
    lastUpdated: "آخر تحديث: نوفمبر 2026",
    companyName: "شركة عبدالرحمن بن رضوان المشيقح للمحاماة وإدارة إجراءات الإفلاس",
    email: "البريد الإلكتروني:",
    phone: "الهاتف:",
    address: "العنوان: طريق الملك عبدالله، حي الأفق، بريدة 52387",
  } : {
    seoTitle: "Privacy Policy",
    seoDesc: "Our privacy policy explains how we collect, use, retain and protect personal information submitted through the website and its online forms.",
    seoKeywords: ["privacy policy", "data protection", "Redwan Law"],
    home: "Home",
    pageTitle: "Privacy Policy",
    subtitle: "Our commitment to protecting your privacy and personal data",
    sections: [
      {
        title: "Introduction",
        content: `Abdulrahman bin Redwan Al-Moshiqeh Law Firm and Bankruptcy Procedures Management ("the Firm") is committed to protecting the privacy of its website users and clients. This policy explains how we collect, use, and protect the personal information you provide to us.`,
        extra: "This policy explains our data-processing practices. Browsing the website does not constitute consent to Meta ad measurement, which requires a separate choice. We reserve the right to update this policy from time to time.",
      },
      {
        title: "Information We Collect",
        content: "We may collect the following types of information:",
        list: [
          "Personal Information: Name, phone number, email when filling out a contact form or requesting a consultation.",
          "Case Information: Details you provide regarding your case or legal inquiry.",
          "Technical Information: IP address, browser type, pages visited, for the purpose of improving user experience.",
          "Cookies: To improve website performance and browsing experience.",
        ],
      },
      {
        title: "How We Use Your Information",
        content: "We use the collected information for the following purposes:",
        list: [
          "Communicating with you regarding your inquiries or consultation requests.",
          "Providing the requested legal services.",
          "Improving our website and services.",
          "Complying with legal and regulatory requirements.",
          "Sending relevant legal updates (with your prior consent).",
        ],
      },
      {
        title: "Information Protection",
        content: "We take appropriate security measures to protect your personal information from unauthorized access, modification, disclosure, or destruction. These measures include:",
        list: [
          "Encrypting data transmitted via SSL/TLS protocol.",
          "Restricting access to personal information to authorized personnel only.",
          "Adhering to professional confidentiality under Saudi Advocacy Law.",
          "Periodic review of security and privacy procedures.",
        ],
      },
      {
        title: "Contact and Appointment Form Processing",
        content: "When you submit the contact form or book an appointment, the information you enter is stored in the Firm's internal systems, hosted with a cloud computing provider inside the Kingdom of Saudi Arabia, and is accessed only by the Firm's relevant staff to respond to your request.",
        list: [
          "The data includes your name, mobile number, email address, service type, and inquiry text or appointment notes.",
          "Booking confirmations are sent through a licensed SMS provider.",
          "Remote appointments are created in the Firm's Google Workspace calendar, and the meeting link (Google Meet) is sent to your mobile.",
          "The information is used only to receive the inquiry, contact you, and provide the requested service.",
          "Personal fields from the form are not sent to Google Analytics as part of the site's measurement events.",
        ],
        extra: "Please do not include highly sensitive information or case documents in the general contact form. A suitable exchange channel can be arranged after the initial contact.",
      },
      {
        title: "Professional Confidentiality",
        content: "In addition to this privacy policy, the Firm adheres to professional confidentiality as stipulated in the Saudi Advocacy Law. All information related to client cases is subject to absolute professional confidentiality protection and is not disclosed except with client consent or by court order.",
      },
      {
        title: "Analytics & Performance Measurement (Google Analytics)",
        content: "We use Google Analytics to analyze website traffic and understand how visitors use our site. This service collects anonymized data including:",
        list: [
          "Pages visited and visit duration.",
          "Device type, browser, and operating system.",
          "Approximate geographic location (city level).",
          "Traffic source (search engine, direct link, advertisement).",
        ],
        extra: "This data is processed by Google in accordance with its privacy policy. You can prevent this data collection by installing the Google Analytics Opt-out Browser Add-on.",
      },
      {
        title: "Meta Advertising Measurement — Optional Consent",
        content: "We do not load Meta Pixel before your separate consent. After consent, we measure visits to selected public pages, successful contact-form submissions and confirmed bookings. We do not use it in creditor portals, case pages, reports or the booking confirmation page.",
        list: [
          "Meta may receive your IP address, device/browser information, cookie identifiers, public page URLs and referrer. These data are not necessarily anonymous and may be processed outside Saudi Arabia under Meta's policy.",
          "We do not send client names, phone numbers, emails, inquiry text, service selections, case numbers or claim amounts to Meta. Automatic advanced matching is disabled.",
          "A successful inquiry is measured as a Lead, and a confirmed appointment as Schedule. Neither proves a retained client. WhatsApp and phone clicks are not confirmed conversions in this measurement.",
          "Consent is optional. Declining does not affect inquiries or bookings. Your choice is stored locally for up to 180 days.",
        ],
        extra: "You can change or withdraw consent using 'Meta ad measurement preferences' near the bottom of the page. Withdrawal stops subsequent sending and removes this integration's advertising cookies, but does not retrospectively delete data already received by Meta. This choice does not change the Google measurement settings described above.",
      },
      {
        title: "Cookies",
        content: "Our website uses cookies for the following purposes:",
        list: [
          "Essential cookies: To ensure the website functions properly.",
          "Analytics cookies (Google Analytics): To understand how visitors use the site.",
          "Advertising cookies (Google Ads): To measure ad performance and improve targeting.",
          "Meta advertising cookies: Used by this integration only after separate optional consent.",
        ],
        extra: "You can control or disable cookies through your browser settings. Disabling some cookies may affect your experience using the website.",
      },
      {
        title: "Sharing Information with Third Parties",
        content: "We do not sell or rent your personal information to any third party. We may share information only in the following cases:",
        list: [
          "With your explicit consent.",
          "To comply with a court order or legal requirement.",
          "With our hosting, SMS, and Google Workspace providers, only to the extent required to operate the contact form and appointment booking.",
          "With Google for website analytics and advertising performance measurement, without sending personal contact-form fields in measurement events.",
        ],
      },
      {
        title: "Your Rights",
        content: "Under the Saudi Personal Data Protection Law, you have the right to:",
        list: [
          "Access your personal data stored with us.",
          "Request correction or update of your data.",
          "Request deletion of your data (subject to legal obligations).",
          "Object to processing your data for marketing purposes.",
          "Withdraw your consent at any time.",
        ],
      },
      {
        title: "Contact Us",
        content: "For any inquiries or requests related to the privacy policy or your personal data, please contact us via:",
        contact: true,
      },
    ],
    lastUpdated: "Last updated: November 2026",
    companyName: "Abdulrahman bin Redwan Al-Moshiqeh Law Firm and Bankruptcy Procedures Management",
    email: "Email:",
    phone: "Phone:",
    address: "Address: King Abdullah Road, Al-Ufuq District, Buraydah 52387",
  };

  return (
    <>
      <SEOHead
        title={content.seoTitle}
        description={content.seoDesc}
        keywords={content.seoKeywords}
        canonicalUrl="/privacy"
      />

      {/* Page Hero */}
      <section className="relative pt-28 md:pt-32 pb-16 md:pb-20 bg-[var(--color-navy)]">
        <div className="container mx-auto px-5 md:px-4 lg:px-8 relative z-10">
          <nav aria-label="breadcrumb" className="flex items-center gap-3 mb-4">
            <Link href={lp("/")} className="font-body text-sm text-white/50 hover:text-white/80 transition-colors">{content.home}</Link>
            <span className="text-white/30">/</span>
            <span className="font-body text-sm text-[var(--color-gold)]">{content.pageTitle}</span>
          </nav>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">{content.pageTitle}</h1>
          <p className="font-body text-base md:text-lg text-white/60 max-w-2xl">
            {content.subtitle}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24 bg-[var(--color-cream)]">
        <div className="container mx-auto px-5 md:px-4 lg:px-8">
          <div
            ref={contentRef}
            className="max-w-4xl mx-auto bg-white border border-[var(--color-border)] p-6 md:p-10 lg:p-14"
            style={getFadeStyle(contentVisible, "up", 0)}
          >
            <div className="prose-legal space-y-8 font-body text-sm md:text-base text-[var(--color-navy)]/80 leading-relaxed">
              {content.sections.map((section, idx) => (
                <div key={idx}>
                  <h2 className="font-heading text-lg md:text-xl font-semibold text-[var(--color-navy)] mb-3">{section.title}</h2>
                  <p>{section.content}</p>
                  {section.extra && <p className="mt-3">{section.extra}</p>}
                  {section.list && (
                    <ul className={`list-disc list-inside space-y-2 ${isRTL ? 'mr-4' : 'ml-4'} mt-3`}>
                      {section.list.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {section.contact && (
                    <div className="mt-4 p-4 bg-[var(--color-cream)] border border-[var(--color-border)]">
                      <p className="font-heading text-sm font-semibold text-[var(--color-navy)] mb-2">{content.companyName}</p>
                      <p>{content.email} <a href="mailto:info@redwan.sa" className="text-[var(--color-gold)] hover:underline">info@redwan.sa</a></p>
                      <p>{content.phone} <a href="tel:+966920032760" className="text-[var(--color-gold)] hover:underline" dir="ltr">920032760</a></p>
                      <p>{content.address}</p>
                    </div>
                  )}
                </div>
              ))}

              {/* Last Updated */}
              <div className="pt-6 border-t border-[var(--color-border)]">
                <p className="font-body text-xs text-[var(--color-navy)]/40">
                  {content.lastUpdated}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
