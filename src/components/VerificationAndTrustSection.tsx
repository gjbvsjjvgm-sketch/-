import { useState } from 'react';
import { Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { BUSINESS_INFO, MUSANED_STEPS } from '../data/aflakData';

export default function VerificationAndTrustSection() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);
  const [signError, setSignError] = useState(false);

  const handleCopy = (key: string, value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const verificationRecords = [
    { key: 'name', label: 'الاسم التجاري الرسمي', value: BUSINESS_INFO.nameAr, isMono: false },
    { key: 'license', label: 'رقم ترخيص وزارة الموارد البشرية', value: BUSINESS_INFO.licenseNumber, isMono: true },
    { key: 'cr', label: 'رقم السجل التجاري', value: BUSINESS_INFO.commercialRegister, isMono: true },
    { key: 'phone', label: 'رقم الاتصال المعتمد', value: BUSINESS_INFO.phonePrimaryDisplay, isMono: true, dirLtr: true },
    { key: 'whatsapp', label: 'رقم الواتساب الرسمي', value: BUSINESS_INFO.phoneSecondaryDisplay, isMono: true, dirLtr: true },
    { key: 'email', label: 'البريد الإلكتروني الرسمي', value: BUSINESS_INFO.email, isMono: true, dirLtr: true },
    { key: 'address', label: 'العنوان الوطني المطابق لخرائط جوجل', value: BUSINESS_INFO.fullAddress, isMono: false },
  ];

  return (
    <section id="verification" className="py-16 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Official Business Verification & Google Search NAP Consistency Panel */}
          <div className="lg:col-span-6 bg-[#0F172A] text-white rounded-2xl p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-[#E2C785] text-xs font-semibold mb-4">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>بيانات التوثيق النظامي والامتثال لسياسات جوجل</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug balance-text mb-4">
                سجل تجاري وترخيص مساند موثقان ومطابقان للوحة المكتب وخرائط جوجل
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8">
                حرصاً على الشفافية ومطابقة معايير التوثيق في محرك بحث جوجل ومنصة مساند، نعرض كافة البيانات القانونية واللوحات الرسمية للمقر ({BUSINESS_INFO.officeNumber}) بوضوح تام دون وسطاء.
              </p>

              <dl className="divide-y divide-white/10 border-y border-white/10">
                {verificationRecords.map((item) => (
                  <div
                    key={item.key}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <dt className="text-xs text-slate-400 mb-0.5">{item.label}</dt>
                      <dd
                        dir={item.dirLtr ? 'ltr' : undefined}
                        className={`text-sm sm:text-base font-medium text-white break-words ${
                          item.isMono ? 'font-mono-num' : ''
                        } ${item.dirLtr ? 'text-right' : ''}`}
                      >
                        {item.value}
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.key, item.value)}
                      aria-label={`نسخ ${item.label}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedKey === item.key ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#14B8A6]" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-slate-400">{BUSINESS_INFO.workingHours}</span>
              <a
                href={BUSINESS_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C59B43] text-[#09101D] text-xs sm:text-sm font-bold hover:bg-[#D6AE57] transition-colors whitespace-nowrap shrink-0"
              >
                <span>تحقق من الموقع على Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Real Office Signage & Official Licenses + 4-Step Musaned Workflow */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex-1 flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-3 p-4 bg-[#F8F7F4] border-b border-slate-200/80">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
                  {!signError ? (
                    <img
                      src="/assets/aflak/________________8a2f25e0.jpg"
                      alt="اللوحة التعريفية الرسمية لمدخل شركة أفلاك للاستقدام مكتب 34 بالرياض"
                      referrerPolicy="no-referrer"
                      onError={() => setSignError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center p-4 text-center">
                      <span className="font-display text-sm font-bold text-[#E2C785]">
                        لوحة مدخل مكتب 34
                      </span>
                    </div>
                  )}
                </div>

                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
                  {!bannerError ? (
                    <img
                      src="/assets/aflak/________________66882c4e.jpg"
                      alt="مقر الاستقبال في شركة أفلاك للاستقدام مع التراخيص الموثقة وبيانات التواصل"
                      referrerPolicy="no-referrer"
                      onError={() => setBannerError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center p-4 text-center">
                      <span className="font-display text-sm font-bold text-[#E2C785]">
                        مقر الاستقبال والتراخيص
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-semibold text-[#0F766E] mb-2">آلية العمل الرسمية</p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] mb-6">
                  أربع خطوات واضحة من التأشيرة حتى الاستلام
                </h3>
                <ol className="space-y-4">
                  {MUSANED_STEPS.map((st) => (
                    <li key={st.step} className="flex items-start gap-4">
                      <span className="font-mono-num text-sm font-bold text-[#C59B43] pt-0.5 shrink-0">
                        {st.step}.
                      </span>
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-[#0F172A] mb-1">
                          {st.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {st.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
