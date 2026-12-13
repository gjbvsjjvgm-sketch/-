import { useState } from 'react';
import { ChevronDown, ExternalLink, X } from 'lucide-react';
import { BUSINESS_INFO, FAQ_ITEMS } from '../data/aflakData';

type LegalModalType = 'privacy' | 'terms' | null;

export default function FaqAndFooter() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  return (
    <>
      {/* FAQ Section matching Schema.org FAQPage */}
      <section id="faq" className="py-16 sm:py-20 border-t border-slate-200/80">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold text-[#0F766E] mb-2">الأسئلة الشائعة</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] balance-text">
              إجابات نظامية حول التعاقد والضمان والتوثيق
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-2xl px-6 sm:px-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-right cursor-pointer"
                  >
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
                      {item.question}
                    </h3>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0F766E]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed pl-6">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Architectural Footer with NAP & Google Policy Legal Links */}
      <footer className="bg-[#09101D] text-slate-300 py-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5">
              <p className="font-display text-xl font-bold text-white mb-3">
                {BUSINESS_INFO.nameAr}
              </p>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md mb-4">
                {BUSINESS_INFO.platform}. جميع العقود والتكاليف تخضع لأنظمة ولوائح الاستقدام في المملكة العربية السعودية.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span>ترخيص: <strong className="font-mono-num text-white">{BUSINESS_INFO.licenseNumber}</strong></span>
                <span aria-hidden="true">·</span>
                <span>سجل تجاري: <strong className="font-mono-num text-white">{BUSINESS_INFO.commercialRegister}</strong></span>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm">
              <p className="font-semibold text-white mb-2">العنوان والتواصل الرسمي</p>
              <p className="text-slate-400 leading-relaxed">{BUSINESS_INFO.fullAddress}</p>
              <p>
                <a
                  href={`tel:${BUSINESS_INFO.phonePrimary}`}
                  dir="ltr"
                  className="font-mono-num text-slate-200 hover:text-[#E2C785] transition-colors"
                >
                  {BUSINESS_INFO.phonePrimaryDisplay}
                </a>
                <span className="mx-2 text-slate-600">/</span>
                <a
                  href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                  dir="ltr"
                  className="font-mono-num text-slate-200 hover:text-[#E2C785] transition-colors"
                >
                  {BUSINESS_INFO.phoneSecondaryDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  dir="ltr"
                  className="font-mono-num text-xs text-slate-300 hover:text-[#E2C785] transition-colors"
                >
                  {BUSINESS_INFO.email}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={BUSINESS_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E2C785] hover:underline"
                >
                  <span>رابط ملف النشاط التجاري على خرائط جوجل</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-semibold text-white mb-2">السياسات والامتثال</p>
              <div>
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  سياسة الخصوصية وحماية البيانات
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  الضوابط النظامية وشروط مساند
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {BUSINESS_INFO.nameAr} — الرياض، المملكة العربية السعودية.</p>
            <p>{BUSINESS_INFO.workingHours}</p>
          </div>
        </div>
      </footer>

      {/* Privacy Policy & Regulatory Terms Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <h3 id="legal-modal-title" className="font-display text-xl font-bold text-[#0F172A]">
                {legalModal === 'privacy'
                  ? 'سياسة الخصوصية وحماية البيانات'
                  : 'الضوابط النظامية وشروط منصة مساند'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="إغلاق النافذة"
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-slate-600 leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    تلتزم <strong>{BUSINESS_INFO.nameAr}</strong> بحماية خصوصية بيانات العملاء وعدم مشاركتها مع أي طرف ثالث غير مخول، وتُستخدم البيانات المدخلة في نموذج الطلب حصرياً للتواصل بشأن طلبات الاستقدام وتوثيقها عبر منصة مساند.
                  </p>
                  <p>
                    لا يقوم هذا الموقع بجمع أي بيانات مالية أو أرقام بطاقات بنكية، حيث تتم كافة المدفوعات الرسمية من خلال القنوات المعتمدة في منصة مساند أو الحسابات البنكية الرسمية للشركة.
                  </p>
                  <p>
                    للاستفسار عن بياناتكم أو طلب تعديلها يمكنكم التواصل مباشرة عبر الرقم المعتمد{' '}
                    <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                      {BUSINESS_INFO.phonePrimary}
                    </span>
                    .
                  </p>
                </>
              ) : (
                <>
                  <p>
                    تعمل الشركة بموجب ترخيص وزارة الموارد البشرية والتنمية الاجتماعية رقم{' '}
                    <strong className="font-mono-num text-[#0F172A]">
                      {BUSINESS_INFO.licenseNumber}
                    </strong>{' '}
                    وسجل تجاري رقم{' '}
                    <strong className="font-mono-num text-[#0F172A]">
                      {BUSINESS_INFO.commercialRegister}
                    </strong>
                    .
                  </p>
                  <p>
                    تخضع جميع عقود استقدام العمالة المنزلية والضمان لمدة 90 يوماً للائحة عمال الخدمة المنزلية ومن في حكمهم، وللشروط الموحدة المعتمدة داخل منصة مساند الرسمية.
                  </p>
                  <p>
                    المقر الرسمي المعتمد للزيارات واستلام المعاملات: {BUSINESS_INFO.fullAddress}.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
