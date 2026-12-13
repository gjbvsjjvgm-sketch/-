import { useState } from 'react';
import { ArrowUpLeft, Check } from 'lucide-react';
import { CORRIDOR_COUNTRIES, SERVICES_LIST } from '../data/aflakData';

interface ServicesAndNationalitiesProps {
  selectedCountryId: string | null;
  onSelectCountry: (id: string) => void;
  onBookWithSelection: (countryName: string, profession?: string) => void;
}

export default function ServicesAndNationalities({
  selectedCountryId,
  onSelectCountry,
  onBookWithSelection,
}: ServicesAndNationalitiesProps) {
  const [imgError, setImgError] = useState(false);

  const activeCountry =
    CORRIDOR_COUNTRIES.find((c) => c.id === selectedCountryId) ?? CORRIDOR_COUNTRIES[0];

  return (
    <>
      {/* Services Asymmetric Bento Section */}
      <section id="services" className="py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#0F766E] mb-2">خدمات الاستقدام المعتمدة</p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#0F172A] balance-text">
              حلول استقدام متكاملة مصممة لاحتياجات الأسرة السعودية
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Editorial Visual Card */}
            <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                {!imgError ? (
                  <img
                    src="/assets/aflak/________________43186e04.jpg"
                    alt="وصول كوادر العمالة المنزلية المستقدمة عبر شركة أفلاك للاستقدام بالزي الرسمي وملفات السفر"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0F172A] to-[#1E293B] flex items-center justify-center p-6 text-center">
                    <span className="font-display text-xl font-bold text-[#E2C785]">
                      معايير جودة الرعاية المنزلية
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                    انتقاء دقيق ومطابقة مهنية
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    نعتمد على شبكة وكلاء خارجيين مرخصين لإجراء الفحوصات الطبية والتحقق من الخبرة العملية قبل إصدار التأشيرة وتوثيق العقد في مساند.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
                  <span>تعاقد إلكتروني موحد</span>
                  <span aria-hidden="true">·</span>
                  <span>متابعة حتى الاستلام بالرياض</span>
                </div>
              </div>
            </div>

            {/* 2x2 Numbered Services Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {SERVICES_LIST.map((service) => (
                <article
                  key={service.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-[#C59B43]/60 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-4">
                      <span className="font-mono-num font-semibold text-[#C59B43]">
                        {service.index}.
                      </span>
                      <span>{service.warranty}</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] mb-3">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {service.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 truncate">{service.contractBasis}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onBookWithSelection(activeCountry.nameAr, service.professions[0])
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>طلب الخدمة</span>
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Partner Corridors & Interactive Nationality Filter */}
      <section id="corridors" className="py-16 sm:py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#0F766E] mb-2">الدول والجنسيات المعتمدة</p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#0F172A] balance-text">
                مسارات استقدام مرخصة ومرتبطة بالمدار الفلكي ثلاثي الأبعاد
              </h2>
            </div>

            {/* Interactive Segmented Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F8F7F4] border border-slate-200 rounded-xl"
              role="tablist"
              aria-label="اختيار دولة الاستقدام"
            >
              {CORRIDOR_COUNTRIES.map((country) => {
                const isActive = activeCountry.id === country.id;
                return (
                  <button
                    key={country.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectCountry(country.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0F172A] text-white font-semibold'
                        : 'text-slate-600 hover:text-[#0F172A] hover:bg-white'
                    }`}
                  >
                    {country.nameAr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Corridor Detail Card */}
          <div className="bg-[#F8F7F4] border border-slate-200 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                <span>مسار استقدام دولي</span>
                <span aria-hidden="true">·</span>
                <span>{activeCountry.nameEn}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-3">
                الاستقدام من {activeCountry.nameAr}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                {activeCountry.musanedStatus}. تشمل الخدمة مطابقة السير الذاتية، التدقيق الطبي والمستندات الرسمية، والمتابعة المباشرة حتى الوصول إلى مدينة الرياض.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-200/80">
                <div>
                  <p className="text-xs text-slate-500 mb-1">المدة التقديرية للوصول</p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {activeCountry.estimatedArrival}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">التوثيق المالي والنظامي</p>
                  <p className="text-sm font-semibold text-[#0F766E]">
                    عقد مساند الإلكتروني الموحد
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              <p className="text-xs font-semibold text-slate-500 mb-4">المهن المتوفرة لهذا المسار</p>
              <ul className="space-y-3 mb-6">
                {activeCountry.professions.map((prof) => (
                  <li key={prof} className="flex items-center gap-2.5 text-sm font-medium text-[#0F172A]">
                    <Check className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <span>{prof}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() =>
                  onBookWithSelection(activeCountry.nameAr, activeCountry.professions[0])
                }
                className="w-full py-3 px-4 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer"
              >
                طلب استقدام من {activeCountry.nameAr}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
