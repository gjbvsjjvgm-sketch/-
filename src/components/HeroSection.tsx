import { Component, ErrorInfo, lazy, ReactNode, Suspense } from 'react';
import { ArrowUpLeft, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../data/aflakData';

const AflakScene3D = lazy(() => import('./AflakScene3D'));

interface HeroSectionProps {
  selectedCountryId: string | null;
  onSelectCountry: (id: string | null) => void;
  onRequestClick: () => void;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Fallback renders automatically when 3D bundle fails to load
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function SceneStagePlaceholder() {
  return (
    <div className="relative w-full h-full min-h-[500px] lg:min-h-[620px] rounded-2xl overflow-hidden bg-[#09101D] border border-white/10 flex flex-col items-center justify-center p-8 text-center text-slate-200">
      <div className="w-24 h-24 rounded-full border border-[#C59B43]/50 flex items-center justify-center mb-4">
        <span className="font-display text-2xl font-bold text-[#E2C785]">أفلاك</span>
      </div>
      <p className="text-base font-semibold text-white">مجسم شركة أفلاك للاستقدام ثلاثي الأبعاد</p>
      <p className="text-sm text-slate-400 mt-1 max-w-sm">
        الرياض · حي قرطبة · شارع خالد بن الوليد · ترخيص مساند {BUSINESS_INFO.licenseNumber}
      </p>
    </div>
  );
}

export default function HeroSection({
  selectedCountryId,
  onSelectCountry,
  onRequestClick,
}: HeroSectionProps) {
  const fallbackStage = <SceneStagePlaceholder />;

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Narrative & Primary Value Proposition */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 mb-5">
                <span>الرياض · حي قرطبة</span>
                <span aria-hidden="true">·</span>
                <span>مرخصة من وزارة الموارد البشرية</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#0F766E] font-semibold">
                  {BUSINESS_INFO.licenseNumber}
                </span>
              </div>

              <h1
                className="font-display font-extrabold text-[#0F172A] leading-[1.2] tracking-tight balance-text mb-6"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.35rem)' }}
              >
                استقدام عمالة منزلية موثق ومعتمد عبر مساند في الرياض
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-[1.75] max-w-xl mb-8">
                تقدم شركة أفلاك للاستقدام خدمات استقدام العاملات المنزليات والسائقين الخاصين والطباخات والمربيات بعقود إلكترونية رسمية عبر منصة مساند، مع التزام كامل بالأنظمة السعودية وضمان نظامي لمدة 90 يوماً.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onRequestClick}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#0F172A] text-white text-sm sm:text-base font-semibold hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B43]"
                >
                  <span>تقديم طلب استقدام</span>
                  <ArrowUpLeft className="w-4 h-4 text-[#E2C785]" />
                </button>

                <a
                  href={BUSINESS_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-[#0F172A] hover:text-[#0F766E] underline underline-offset-8 decoration-slate-300 hover:decoration-[#0F766E] transition-colors whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-4 h-4 text-[#C59B43]" />
                  <span>موقع الشركة على خرائط جوجل</span>
                </a>
              </div>
            </div>

            {/* Quiet Physical Address Verification Note */}
            <div className="mt-10 pt-6 border-t border-slate-200/90 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p className="font-semibold text-[#0F172A] mb-1">العنوان الوطني المعتمد</p>
              <p>{BUSINESS_INFO.fullAddress}</p>
            </div>
          </div>

          {/* Interactive 3D Architectural Stage (Async Lazy Loaded) */}
          <div className="lg:col-span-7 flex">
            <SceneErrorBoundary fallback={fallbackStage}>
              <Suspense fallback={fallbackStage}>
                <AflakScene3D
                  selectedCountryId={selectedCountryId}
                  onSelectCountry={onSelectCountry}
                />
              </Suspense>
            </SceneErrorBoundary>
          </div>
        </div>

        {/* Full-Width 4-Column Regulatory Verification Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-8 border-t border-slate-200/90">
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-1.5">ترخيص وزارة الموارد البشرية</p>
            <p className="font-mono-num text-xl sm:text-2xl font-bold text-[#0F172A]">
              {BUSINESS_INFO.licenseNumber}
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-1.5">السجل التجاري المعتمد</p>
            <p className="font-mono-num text-xl sm:text-2xl font-bold text-[#0F172A]">
              {BUSINESS_INFO.commercialRegister}
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-1.5">مدة الضمان النظامي</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#0F766E]">
              {BUSINESS_INFO.warrantyDays}
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-1.5">الهاتف المباشر والواتساب</p>
            <a
              href={`tel:${BUSINESS_INFO.phonePrimary}`}
              dir="ltr"
              className="font-mono-num text-lg sm:text-xl font-bold text-[#0F172A] hover:text-[#0F766E] transition-colors inline-block"
            >
              {BUSINESS_INFO.phonePrimaryDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
