export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  contractBasis: string;
  warranty: string;
  professions: string[];
}

export interface CorridorCountry {
  id: string;
  nameAr: string;
  nameEn: string;
  nodeColor: string;
  professions: string[];
  estimatedArrival: string;
  musanedStatus: string;
  orbitRadius: number;
  orbitAngle: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const BUSINESS_INFO = {
  nameAr: 'شركة أفلاك للاستقدام',
  nameEn: 'Aflak Recruitment Company',
  licenseNumber: '3801238',
  commercialRegister: '7004359431',
  phonePrimary: '+966554084322',
  phonePrimaryDisplay: '0554084322',
  phoneSecondary: '+966502255955',
  phoneSecondaryDisplay: '0502255955',
  email: 'info@tadbier-uae.com',
  officeNumber: 'مكتب 34',
  streetAddress: 'شارع خالد بن الوليد، حي قرطبة، الدور الأول فوق صيدلية كنوز، مكتب 34',
  city: 'الرياض',
  country: 'المملكة العربية السعودية',
  fullAddress: 'شارع خالد بن الوليد، حي قرطبة، الدور الأول فوق صيدلية كنوز، مكتب 34، الرياض، المملكة العربية السعودية',
  googleMapsUrl: 'https://maps.app.goo.gl/jwzHMYQDP3cemYwB9?g_st=ac',
  workingHours: 'السبت – الخميس · 9:00 صباحاً – 9:00 مساءً',
  platform: 'منصة مساند الرسمية — وزارة الموارد البشرية والتنمية الاجتماعية',
  warrantyDays: '90 يوماً',
} as const;

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'housekeeping',
    index: '01',
    title: 'استقدام العاملات المنزليات',
    summary:
      'ترشيح عاملات منزليات مدربات وفق معايير السلامة والمهارة المنزلية، مع إتمام كافة إجراءات الفحص الطبي والتدقيق المهني قبل الوصول.',
    contractBasis: 'عقد إلكتروني موحد عبر منصة مساند',
    warranty: 'ضمان نظامي 90 يوماً',
    professions: ['عاملة منزلية', 'رعاية شؤون المنزل'],
  },
  {
    id: 'drivers',
    index: '02',
    title: 'استقدام السائقين الخاصين',
    summary:
      'توفير سائقين خاصين مرخصين وذوي خبرة في القيادة داخل المدن الكبرى والالتزام بأنظمة المرور السعودية والسلامة الأسرية.',
    contractBasis: 'التحقق من رخصة القيادة واللياقة الطبية',
    warranty: 'ضمان نظامي 90 يوماً',
    professions: ['سائق خاص'],
  },
  {
    id: 'culinary',
    index: '03',
    title: 'الطباخات المنزليات والضيافة',
    summary:
      'استقطاب طباخات منزليات متمرسات في إعداد الوجبات اليومية ومناسبات الضيافة، مع مراعاة اشتراطات النظافة وسلامة الغذاء.',
    contractBasis: 'اختيار السيرة الذاتية والمقابلة المرئية',
    warranty: 'ضمان نظامي 90 يوماً',
    professions: ['طباخة منزلية', 'مقدمة ضيافة'],
  },
  {
    id: 'caregiving',
    index: '04',
    title: 'المربيات والرعاية المنزلية الخاصة',
    summary:
      'كوادر مؤهلة للعناية بالأطفال وكبار السن داخل المنزل، يتم انتقاؤها بعناية من حيث الخبرة السابقة والمهارات السلوكية.',
    contractBasis: 'توثيق الخبرة والشهادات عبر الوكلاء المعتمدين',
    warranty: 'ضمان نظامي 90 يوماً',
    professions: ['مربية أطفال', 'ممرضة منزلية'],
  },
];

export const CORRIDOR_COUNTRIES: CorridorCountry[] = [
  {
    id: 'philippines',
    nameAr: 'الفلبين',
    nameEn: 'Philippines',
    nodeColor: '#D4AF37',
    professions: ['عاملة منزلية', 'مربية أطفال', 'ممرضة منزلية', 'سائق خاص'],
    estimatedArrival: '45 – 75 يوماً حسب مسار التأشيرة',
    musanedStatus: 'متاح عبر التعاقد الإلكتروني الموحد في مساند',
    orbitRadius: 3.1,
    orbitAngle: 0.4,
  },
  {
    id: 'bangladesh',
    nameAr: 'بنغلاديش',
    nameEn: 'Bangladesh',
    nodeColor: '#14B8A6',
    professions: ['عاملة منزلية', 'طباخة منزلية', 'سائق خاص'],
    estimatedArrival: '35 – 60 يوماً حسب اكتمال المستندات',
    musanedStatus: 'متاح عبر التعاقد الإلكتروني الموحد في مساند',
    orbitRadius: 3.55,
    orbitAngle: 1.65,
  },
  {
    id: 'kenya',
    nameAr: 'كينيا',
    nameEn: 'Kenya',
    nodeColor: '#F59E0B',
    professions: ['عاملة منزلية', 'مربية أطفال', 'سائق خاص'],
    estimatedArrival: '30 – 55 يوماً حسب إجراءات السفر',
    musanedStatus: 'متاح عبر التعاقد الإلكتروني الموحد في مساند',
    orbitRadius: 3.95,
    orbitAngle: 2.9,
  },
  {
    id: 'ethiopia',
    nameAr: 'إثيوبيا',
    nameEn: 'Ethiopia',
    nodeColor: '#38BDF8',
    professions: ['عاملة منزلية', 'طباخة منزلية'],
    estimatedArrival: '30 – 50 يوماً حسب الجاهزية الصحية',
    musanedStatus: 'متاح عبر التعاقد الإلكتروني الموحد في مساند',
    orbitRadius: 3.3,
    orbitAngle: 4.15,
  },
  {
    id: 'srilanka',
    nameAr: 'سريلانكا',
    nameEn: 'Sri Lanka',
    nodeColor: '#E2E8F0',
    professions: ['عاملة منزلية', 'ممرضة منزلية', 'طباخة منزلية'],
    estimatedArrival: '45 – 70 يوماً حسب الاعتماد القنصلي',
    musanedStatus: 'متاح عبر التعاقد الإلكتروني الموحد في مساند',
    orbitRadius: 4.2,
    orbitAngle: 5.35,
  },
];

export const MUSANED_STEPS = [
  {
    step: '01',
    title: 'إصدار التأشيرة عبر منصة مساند',
    detail: 'التحقق من الأهلية وإصدار تأشيرة الاستقدام إلكترونياً برقم الهوية الوطنية أو الإقامة عبر بوابة مساند الرسمية.',
  },
  {
    step: '02',
    title: 'اختيار السيرة الذاتية والموافقة',
    detail: 'استعراض ملفات المرشحين والمرشحات والتحقق من الخبرات واللغة والمهارات بالتنسيق المباشر مع مستشار الاستقدام.',
  },
  {
    step: '03',
    title: 'توثيق العقد وسداد الرسوم نظامياً',
    detail: 'إبرام العقد الموحد وسداد التكلفة المعتمدة عبر قنوات الدفع الرسمية داخل منصة مساند بما يضمن حقوق الطرفين.',
  },
  {
    step: '04',
    title: 'الاستقبال بالرياض وضمان 90 يوماً',
    detail: 'متابعة إجراءات السفر والفحص الطبي حتى الاستلام في الرياض، مع تفعيل الضمان النظامي لمدة 90 يوماً.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'هل شركة أفلاك للاستقدام مرخصة ومعتمدة في منصة مساند؟',
    answer:
      'نعم، شركة أفلاك للاستقدام مرخصة رسمياً من وزارة الموارد البشرية والتنمية الاجتماعية برقم ترخيص 3801238 وسجل تجاري رقم 7004359431، وتتم جميع التعاقدات إلكترونياً عبر منصة مساند الحكومية.',
  },
  {
    question: 'أين يقع مقر شركة أفلاك للاستقدام في الرياض؟',
    answer:
      'يقع المقر الرئيسي في مدينة الرياض، حي قرطبة، شارع خالد بن الوليد، الدور الأول فوق صيدلية كنوز، ويمكن الوصول إليه مباشرة عبر رابط خرائط جوجل الموثق في الصفحة.',
  },
  {
    question: 'ما هي مدة الضمان النظامية على العمالة المنزلية المستقدمة؟',
    answer:
      'تلتزم الشركة بضمان نظامي لمدة 90 يوماً من تاريخ وصول العاملة أو العامل المنزلي وفق لائحة وزارة الموارد البشرية ومنصة مساند، ويشمل ذلك التعويض أو الاستبدال في الحالات المنصوص عليها نظامياً.',
  },
  {
    question: 'ما هي الجنسيات والمهن المتاحة للاستقدام عبر الشركة؟',
    answer:
      'تتوفر خدمات استقدام العاملات المنزليات، الطباخات، المربيات، الممرضات المنزليات، والسائقين الخاصين من الدول المعتمدة في منصة مساند مثل الفلبين وبنغلاديش وكينيا وإثيوبيا وسريلانكا حسب التأشيرة والأنظمة السارية.',
  },
];
