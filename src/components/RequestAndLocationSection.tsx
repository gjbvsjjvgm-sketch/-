import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { BUSINESS_INFO, CORRIDOR_COUNTRIES } from '../data/aflakData';

interface RequestAndLocationSectionProps {
  preselectedCountry: string;
  preselectedProfession: string;
}

const PROFESSION_OPTIONS = [
  'عاملة منزلية',
  'سائق خاص',
  'طباخة منزلية',
  'مربية أطفال',
  'ممرضة منزلية',
];

export default function RequestAndLocationSection({
  preselectedCountry,
  preselectedProfession,
}: RequestAndLocationSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [profession, setProfession] = useState(preselectedProfession || 'عاملة منزلية');
  const [nationality, setNationality] = useState(preselectedCountry || 'الفلبين');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    fullName: string;
    phone: string;
    profession: string;
    nationality: string;
    whatsappHref: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedCountry) setNationality(preselectedCountry);
  }, [preselectedCountry]);

  useEffect(() => {
    if (preselectedProfession) setProfession(preselectedProfession);
  }, [preselectedProfession]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanedName = fullName.trim();
    const cleanedPhone = phone.replace(/[\s-]/g, '');
    const saudiPhoneRegex = /^(05\d{8}|(\+?966)5\d{8})$/;

    if (cleanedName.length < 3) {
      setErrorMsg('يرجى إدخال الاسم الكامل (3 أحرف على الأقل).');
      return;
    }

    if (!saudiPhoneRegex.test(cleanedPhone)) {
      setErrorMsg('يرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05 أو +9665.');
      return;
    }

    const messageText = `السلام عليكم، أرغب في تقديم طلب استقدام عبر شركة أفلاك للاستقدام:%0A- الاسم: ${encodeURIComponent(
      cleanedName,
    )}%0A- الجوال: ${encodeURIComponent(cleanedPhone)}%0A- المهنة: ${encodeURIComponent(
      profession,
    )}%0A- الجنسية المفضلة: ${encodeURIComponent(nationality)}${
      notes.trim() ? `%0A- ملاحظات: ${encodeURIComponent(notes.trim())}` : ''
    }`;

    const whatsappHref = `https://wa.me/966502255955?text=${messageText}`;

    setSubmittedSummary({
      fullName: cleanedName,
      phone: cleanedPhone,
      profession,
      nationality,
      whatsappHref,
    });
  };

  return (
    <section id="request" className="py-16 sm:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Interactive Recruitment Consultation & Request Form */}
          <div className="lg:col-span-6 bg-[#F8F7F4] border border-slate-200 rounded-2xl p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] mb-2">تقديم طلب استقدام</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-3 balance-text">
                تواصل مع مستشار الاستقدام في الرياض
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-7">
                أدخل بيانات الطلب لتجهيز السير الذاتية المناسبة وتوجيهك لإتمام التعاقد النظامي عبر منصة مساند.
              </p>

              {!submittedSummary ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="aflak-name"
                      className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                    >
                      الاسم الكامل
                    </label>
                    <input
                      id="aflak-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: خالد بن محمد السبيعي"
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="aflak-phone"
                      className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                    >
                      رقم الجوال
                    </label>
                    <input
                      id="aflak-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XXXXXXXX"
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-[#0F172A] font-mono-num text-right focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="aflak-profession"
                        className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                      >
                        المهنة المطلوبة
                      </label>
                      <select
                        id="aflak-profession"
                        value={profession}
                        onChange={(e) => setProfession(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#0F766E]"
                      >
                        {PROFESSION_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="aflak-nationality"
                        className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                      >
                        الدولة المفضلة
                      </label>
                      <select
                        id="aflak-nationality"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#0F766E]"
                      >
                        {CORRIDOR_COUNTRIES.map((c) => (
                          <option key={c.id} value={c.nameAr}>
                            {c.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="aflak-notes"
                      className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                    >
                      تفاصيل إضافية (اختياري)
                    </label>
                    <textarea
                      id="aflak-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="هل لديك تأشيرة صادرة أو متطلبات خبرة محددة؟"
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-800"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-lg bg-[#0F172A] text-white text-sm sm:text-base font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer"
                  >
                    تأكيد الطلب والمتابعة عبر واتساب
                  </button>
                </form>
              ) : (
                <div className="bg-white border border-[#0F766E]/30 rounded-xl p-6 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#0F766E] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        تم تجهيز طلب الاستقدام بنجاح
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        شكراً لك {submittedSummary.fullName}. يمكنك الآن إرسال تفاصيل طلبك مباشرة إلى مستشار خدمة العملاء عبر واتساب الشركة المعتمد.
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#F8F7F4] rounded-lg p-4 text-xs sm:text-sm text-slate-700 space-y-1.5">
                    <p>
                      <span className="text-slate-500">المهنة: </span>
                      <strong className="text-[#0F172A]">{submittedSummary.profession}</strong>
                    </p>
                    <p>
                      <span className="text-slate-500">الدولة: </span>
                      <strong className="text-[#0F172A]">{submittedSummary.nationality}</strong>
                    </p>
                    <p>
                      <span className="text-slate-500">رقم التواصل: </span>
                      <strong dir="ltr" className="font-mono-num text-[#0F172A]">
                        {submittedSummary.phone}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={submittedSummary.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0D655E] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>إرسال الطلب عبر واتساب</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedSummary(null)}
                      className="py-3 px-4 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      تعديل البيانات
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Riyadh Qurtubah Branch Location & Google Maps Verification */}
          <div id="location" className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="bg-[#09101D] text-white rounded-2xl p-6 sm:p-10 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E2C785] mb-2">
                  المقر الرئيسي · الرياض
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4 balance-text">
                  زيارة مكتب شركة أفلاك للاستقدام بحي قرطبة
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  نرحب بزيارتكم في مقرنا الرسمي بشمال الرياض لإتمام الاستشارات الشخصية واستعراض ملفات المرشحين وتوثيق العقود.
                </p>

                {/* Architectural Neighborhood Schematic (Self-contained SVG, Zero External Map Tile Failures) */}
                <div className="rounded-xl bg-[#0F172A] border border-white/10 p-4 mb-6">
                  <svg
                    viewBox="0 0 460 180"
                    className="w-full h-auto"
                    role="img"
                    aria-label="مخطط توضيحي لموقع شركة أفلاك للاستقدام في حي قرطبة بشارع خالد بن الوليد فوق صيدلية كنوز"
                  >
                    <rect width="460" height="180" rx="10" fill="#0B1322" />
                    {/* Grid streets */}
                    <path d="M0 55 H460 M0 130 H460 M110 0 V180 M350 0 V180" stroke="#1E293B" strokeWidth="1.5" />
                    {/* Khalid Bin Al Waleed Main Avenue */}
                    <path d="M20 96 H440" stroke="#C59B43" strokeWidth="4" strokeOpacity="0.45" />
                    <text x="390" y="86" fill="#94A3B8" fontSize="10" textAnchor="end" fontFamily="IBM Plex Sans Arabic, sans-serif">
                      شارع خالد بن الوليد · حي قرطبة
                    </text>

                    {/* Kunooz Pharmacy Ground Floor Landmark */}
                    <rect x="170" y="106" width="120" height="24" rx="4" fill="#1E293B" stroke="#334155" />
                    <text x="230" y="122" fill="#CBD5E1" fontSize="10" textAnchor="middle" fontFamily="IBM Plex Sans Arabic, sans-serif">
                      صيدلية كنوز (الدور الأرضي)
                    </text>

                    {/* Aflak 1st Floor Pin */}
                    <circle cx="230" cy="60" r="16" fill="#C59B43" fillOpacity="0.2" stroke="#C59B43" strokeWidth="1.5" />
                    <circle cx="230" cy="60" r="6" fill="#E2C785" />
                    <text x="230" y="34" fill="#FFFFFF" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="Cairo, sans-serif">
                      شركة أفلاك للاستقدام (الدور الأول · مكتب 34)
                    </text>
                  </svg>
                </div>

                {/* Real Branch Photos Strip */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="aspect-[3/4] rounded-lg overflow-hidden border border-white/10 bg-[#0F172A]">
                    <img
                      src="/assets/aflak/________________e8b8fdd5.jpg"
                      alt="مدخل مكتب 34 لشركة أفلاك للاستقدام بالرياض"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-[3/4] rounded-lg overflow-hidden border border-white/10 bg-[#0F172A]">
                    <img
                      src="/assets/aflak/________________7de65bf7.jpg"
                      alt="منصة الاستقبال وعرض التراخيص الرسمية في شركة أفلاك"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-[3/4] rounded-lg overflow-hidden border border-white/10 bg-[#0F172A]">
                    <img
                      src="/assets/aflak/________________69bd54ab.jpg"
                      alt="واجهة مكتب شركة أفلاك للاستقدام في حي قرطبة"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-3 text-sm text-slate-200">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#E2C785] shrink-0 mt-1" />
                    <span>{BUSINESS_INFO.fullAddress}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#E2C785] shrink-0" />
                    <span>{BUSINESS_INFO.workingHours}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href={`tel:${BUSINESS_INFO.phonePrimary}`}
                      className="inline-flex items-center gap-2 text-white hover:text-[#E2C785] transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#E2C785]" />
                      <span dir="ltr" className="font-mono-num">
                        {BUSINESS_INFO.phonePrimaryDisplay}
                      </span>
                    </a>
                    <span className="text-slate-600" aria-hidden="true">/</span>
                    <a
                      href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                      className="inline-flex items-center gap-2 text-white hover:text-[#E2C785] transition-colors"
                    >
                      <span dir="ltr" className="font-mono-num">
                        {BUSINESS_INFO.phoneSecondaryDisplay}
                      </span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
                <a
                  href={BUSINESS_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#C59B43] text-[#09101D] text-sm font-bold hover:bg-[#D6AE57] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4" />
                  <span>الاتجاهات عبر خرائط جوجل</span>
                </a>
                <a
                  href="https://wa.me/966502255955"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-white/10 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#E2C785]" />
                  <span>واتساب مباشر</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
