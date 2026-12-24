import {
  AdliranImportContractPayload,
  ApprovalRequest,
  AuditLogEntry,
  CalendarEvent,
  CaseDocument,
  ChatConversation,
  ChatMessage,
  Client,
  IntegrationItem,
  LegalCase,
  LegalKnowledgeArticle,
  OfficeChatMessage,
  OfficeGovernancePolicy,
  OfficeUser,
  RecentActivityItem,
} from '@/src/types/legal';
import { addDaysFromTodayKey, getNowShamsiTehranTimestamp } from '@/src/lib/jalali';

export const OFFICE_USERS: OfficeUser[] = [
  {
    id: 'usr-saeed',
    fullName: 'سعید نقدی',
    role: 'MANAGING_LAWYER',
    roleLabel: 'وکیل پایه یک دادگستری (مدیر دفتر)',
    licenseNumber: '۱۸۴۵۲ — کانون وکلای دادگستری مرکز',
    email: 's.naghdi@saeednaghdi.ir',
    avatarPath: '/images/saeed-naghdi-avatar.svg',
  },
  {
    id: 'usr-nima',
    fullName: 'دکتر نیما شجاعی',
    role: 'LEGAL_EXPERT',
    roleLabel: 'کارشناس ارشد حقوقی و پژوهشگر',
    licenseNumber: 'همکار پژوهشی دفتر',
    email: 'n.shojaei@saeednaghdi.ir',
    avatarPath: '/images/saeed-naghdi-avatar.svg',
  },
  {
    id: 'usr-sara',
    fullName: 'سارا محمودی',
    role: 'SECRETARY',
    roleLabel: 'مدیر اجرایی و منشی دفتر',
    email: 'office@saeednaghdi.ir',
    avatarPath: '/images/saeed-naghdi-avatar.svg',
  },
];

// Historical archive offsets so live KPIs reflect the full active firm volume (28 cases, 157 clients, 342 docs)
// while mutating instantaneously whenever the user adds or updates records.
export const ARCHIVE_BASELINE = {
  extraActiveCases: 20,
  extraClients: 149,
  extraDocuments: 335,
  extraClosedCases: 12,
  extraInProgressCases: 9,
  extraActionRequiredCases: 3,
};

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    fullName: 'محمد رضایی',
    nationalId: '۰۰۷۸۴۵۱۲۳۹',
    clientType: 'NATURAL',
    phone: '۰۹۱۲۳۴۸۷۶۱۲',
    email: 'm.rezaei@mail.ir',
    address: 'تهران، میدان ونک، خیابان ملاصدرا، پلاک ۴۲، واحد ۶',
    notes: 'مالک سه واحد تجاری در مجتمع ونک؛ پیگیری حساس الزام به تنظیم سند رسمی و خلع ید.',
    registeredShamsi: '۱۴۰۳/۰۹/۱۵',
    communications: [
      {
        id: 'com-1',
        dateShamsi: '۱۴۰۳/۰۹/۱۵',
        channel: 'حضوری',
        summary: 'تحویل اصل مبایعه‌نامه شماره ۹۸۴۲ و امضای وکالت‌نامه الکترونیکی ثنا.',
      },
      {
        id: 'com-2',
        dateShamsi: '۱۴۰۳/۰۹/۱۶',
        channel: 'تلفنی',
        summary: 'هماهنگی جهت بررسی پیش‌نویس لایحه دفاعیه پیش از ارسال به شعبه ۱۲.',
      },
    ],
  },
  {
    id: 'cli-2',
    fullName: 'شرکت صنعتی پارس‌نگار (سهامی خاص)',
    nationalId: '۱۰۱۰۳۸۴۹۲۱۱',
    clientType: 'LEGAL',
    phone: '۰۲۱۸۸۷۴۳۲۱۰',
    email: 'legal@parsnegar.ir',
    address: 'تهران، خیابان بخارست، کوچه دوازدهم، ساختمان پارس، طبقه ۴',
    notes: 'پرونده مطالبات تجاری و چک‌های صیادی بابت قرارداد تأمین تجهیزات خط تولید.',
    registeredShamsi: '۱۴۰۳/۰۷/۰۴',
    communications: [
      {
        id: 'com-3',
        dateShamsi: '۱۴۰۳/۰۹/۱۰',
        channel: 'حضوری',
        summary: 'جلسه با مدیرعامل جهت تدوین دادخواست تأمین خواسته و توقیف حساب‌های بدهکار.',
      },
    ],
  },
  {
    id: 'cli-3',
    fullName: 'مهناز کریمی',
    nationalId: '۰۰۶۲۱۹۸۴۳۱',
    clientType: 'NATURAL',
    phone: '۰۹۱۲۱۹۸۴۵۳۲',
    email: 'm.karimi@mail.ir',
    address: 'تهران، شهرک غرب، بلوار دادمان، پلاک ۱۸',
    notes: 'مالک زمین کلنگی در منطقه ۲؛ اختلاف با سازنده درباره تأخیر در اخذ پایان‌کار و وجه التزام.',
    registeredShamsi: '۱۴۰۳/۰۶/۲۱',
    communications: [
      {
        id: 'com-4',
        dateShamsi: '۱۴۰۳/۰۹/۱۲',
        channel: 'پیام‌رسان امن',
        summary: 'ارسال گزارش کارشناس رسمی دادگستری درباره درصد پیشرفت فیزیکی پروژه.',
      },
    ],
  },
  {
    id: 'cli-4',
    fullName: 'بهرام شریفی',
    nationalId: '۰۰۵۴۸۷۳۱۹۰',
    clientType: 'NATURAL',
    phone: '۰۹۱۲۶۰۲۹۸۴۵',
    address: 'تهران، سعادت‌آباد، سرو غربی، پلاک ۷۵',
    notes: 'متهم پرونده کیفری ناشی از اختلاف شراکت مدنی؛ دفاع بر مبنای فقدان سوءنیت و حقوقی بودن منشأ اختلاف.',
    registeredShamsi: '۱۴۰۳/۰۸/۱۹',
    communications: [
      {
        id: 'com-5',
        dateShamsi: '۱۴۰۳/۰۹/۱۳',
        channel: 'حضوری',
        summary: 'مطالعه اوراق بازپرسی و جمع‌آوری مکاتبات مالی اثبات‌کننده تسویه حساب.',
      },
    ],
  },
  {
    id: 'cli-5',
    fullName: 'شرکت ساختمانی آریاسازه گستر',
    nationalId: '۱۴۰۰۶۷۲۳۹۸۱',
    clientType: 'LEGAL',
    phone: '۰۲۱۲۲۶۵۹۱۰۰',
    email: 'contracts@ariasazeh.ir',
    address: 'تهران، الهیه، خیابان فرشته، مجتمع اداری سرو، واحد ۳۰۲',
    notes: 'مشاوره مستمر تنظیم قراردادهای پیمانکاری و مشارکت در ساخت.',
    registeredShamsi: '۱۴۰۳/۰۴/۱۲',
    communications: [
      {
        id: 'com-6',
        dateShamsi: '۱۴۰۳/۰۹/۱۴',
        channel: 'ابلاغیه رسمی',
        summary: 'دریافت پیش‌نویس متمم قرارداد مشارکت در ساخت جهت بازبینی نهایی.',
      },
    ],
  },
  {
    id: 'cli-6',
    fullName: 'دکتر فرهاد امیری',
    nationalId: '۰۰۴۹۸۳۲۱۵۶',
    clientType: 'NATURAL',
    phone: '۰۹۱۲۱۱۲۷۸۹۰',
    address: 'تهران، زعفرانیه، خیابان مقدس اردبیلی، پلاک ۳۱',
    notes: 'دعوای تقسیم ترکه و ابطال سند انتقال صوری.',
    registeredShamsi: '۱۴۰۳/۰۵/۰۸',
    communications: [],
  },
  {
    id: 'cli-7',
    fullName: 'مجتمع تجاری آفتاب پایتخت',
    nationalId: '۱۰۳۲۰۵۹۱۸۴۴',
    clientType: 'LEGAL',
    phone: '۰۲۱۸۸۶۹۴۴۱۱',
    address: 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۱۰۵',
    notes: 'دعاوی تعدیل اجاره‌بها و تخلیه اماکن تجاری مشمول قانون روابط موجر و مستأجر ۱۳۵۶ و ۱۳۷۶.',
    registeredShamsi: '۱۴۰۳/۰۳/۱۷',
    communications: [],
  },
  {
    id: 'cli-8',
    fullName: 'زهرا تقوی',
    nationalId: '۰۰۸۱۳۴۹۵۲۲',
    clientType: 'NATURAL',
    phone: '۰۹۱۲۷۳۲۴۵۰۱',
    address: 'تهران، پاسداران، بوستان پنجم، پلاک ۹',
    notes: 'پرونده مطالبه خسارت قرارداد پیش‌فروش ساختمان — مختومه با صدور رأی قطعی به نفع موکل.',
    registeredShamsi: '۱۴۰۳/۰۲/۱۰',
    communications: [],
  },
];

export const INITIAL_CASES: LegalCase[] = [
  {
    id: 'case-1',
    caseNumber: '۱۴۰۳۰۷۵۴',
    title: 'الزام به تنظیم سند رسمی و تحویل واحد تجاری مجتمع ونک',
    domain: 'REAL_ESTATE',
    status: 'IN_PROGRESS',
    courtBranch: 'شعبه ۱۲ دادگاه عمومی حقوقی تهران',
    opposingParty: 'شرکت توسعه عمران پارسیان',
    claimAmountRial: 185000000000,
    summary:
      'خواسته موکل الزام خوانده به تنظیم سند رسمی انتقال شش‌دانگ یک واحد تجاری به پلاک ثبتی ۲۴۵۱/۸۸، اخذ پایان‌کار و پرداخت خسارت تأخیر روزانه مطابق ماده ۵ مبایعه‌نامه.',
    filedShamsi: '۱۴۰۳/۰۶/۱۱',
    nextHearingShamsi: '۱۴۰۳/۰۹/۲۴',
    clientId: 'cli-1',
    assigneeName: 'سعید نقدی',
  },
  {
    id: 'case-2',
    caseNumber: '۱۴۰۳۰۸۱۹',
    title: 'مطالبه وجه چک‌های صیادی و خسارت تأخیر تأدیه قرارداد تجهیزات',
    domain: 'COMMERCIAL',
    status: 'ACTION_REQUIRED',
    courtBranch: 'شعبه ۴ دادگاه تخصصی امور تجاری تهران',
    opposingParty: 'شرکت بازرگانی سپهر صنعت',
    claimAmountRial: 94000000000,
    summary:
      'مطالبه وجه سه فقره چک صیادی برگشت‌خورده همراه با درخواست فوری صدور قرار تأمین خواسته و محاسبه خسارت تأخیر تأدیه بر مبنای شاخص بانک مرکزی.',
    filedShamsi: '۱۴۰۳/۰۸/۰۳',
    nextHearingShamsi: '۱۴۰۳/۰۹/۲۰',
    clientId: 'cli-2',
    assigneeName: 'دکتر نیما شجاعی',
  },
  {
    id: 'case-3',
    caseNumber: '۱۴۰۳۰۶۴۲',
    title: 'مطالبه وجه التزام تأخیر و الزام به ایفای تعهدات قرارداد مشارکت در ساخت',
    domain: 'CIVIL',
    status: 'IN_PROGRESS',
    courtBranch: 'شعبه ۲۸ دادگاه عمومی حقوقی مجتمع قضایی شهید بهشتی',
    opposingParty: 'کاوه محمدی (سازنده)',
    claimAmountRial: 62000000000,
    summary:
      'تأخیر ۱۴ ماهه سازنده در تحویل واحدهای سهم مالک و عدم اخذ گواهی پایان‌کار شهرداری؛ استناد به نظریه هیئت سه‌نفره کارشناسان رسمی.',
    filedShamsi: '۱۴۰۳/۰۵/۱۸',
    nextHearingShamsi: '۱۴۰۳/۱۰/۰۲',
    clientId: 'cli-3',
    assigneeName: 'سعید نقدی',
  },
  {
    id: 'case-4',
    caseNumber: '۱۴۰۳۰۹۰۳',
    title: 'دفاع در پرونده کیفری اتهام خیانت در امانت و انتقال مال غیر',
    domain: 'CRIMINAL',
    status: 'ACTION_REQUIRED',
    courtBranch: 'شعبه ۴ بازپرسی دادسرای عمومی و انقلاب ناحیه ۳ تهران',
    opposingParty: 'شاکی خصوصی: حامد رستگاری',
    claimAmountRial: 45000000000,
    summary:
      'دفاعیه مستند بر حقوقی بودن رابطه مالی ناشی از قرارداد مضاربه و فقدان عنصر معنوی جرم؛ درخواست صدور قرار منع تعقیب.',
    filedShamsi: '۱۴۰۳/۰۸/۲۸',
    nextHearingShamsi: '۱۴۰۳/۰۹/۱۹',
    clientId: 'cli-4',
    assigneeName: 'سعید نقدی',
  },
  {
    id: 'case-5',
    caseNumber: '۱۴۰۳۰۵۱۰',
    title: 'تنظیم و تنفیذ متمم قرارداد مشارکت در ساخت پروژه فرشته',
    domain: 'REAL_ESTATE',
    status: 'IN_PROGRESS',
    courtBranch: 'امور قراردادی و داوری اتاق بازرگانی',
    opposingParty: 'مالکین پلاک ثبتی ۱۱۲۰ فرشته',
    claimAmountRial: 310000000000,
    summary:
      'بازنگری بندهای تعدیل مصالح، ضمانت‌نامه‌های حسن انجام کار و شرط داوری مرضی‌الطرفین.',
    filedShamsi: '۱۴۰۳/۰۷/۲۲',
    nextHearingShamsi: '۱۴۰۳/۰۹/۲۸',
    clientId: 'cli-5',
    assigneeName: 'دکتر نیما شجاعی',
  },
  {
    id: 'case-6',
    caseNumber: '۱۴۰۳۰۴۷۷',
    title: 'ابطال سند رسمی انتقال صوری و استرداد سهم‌الارث',
    domain: 'CIVIL',
    status: 'IN_PROGRESS',
    courtBranch: 'شعبه ۱۷ دادگاه حقوقی تهران',
    opposingParty: 'ورثه مرحوم امیری',
    claimAmountRial: 120000000000,
    summary:
      'اثبات معامله به قصد فرار از دین و صوری بودن بیع‌نامه مستند به فقدان گردش مالی ثمن معامله.',
    filedShamsi: '۱۴۰۳/۰۴/۳۰',
    nextHearingShamsi: '۱۴۰۳/۱۰/۰۹',
    clientId: 'cli-6',
    assigneeName: 'سعید نقدی',
  },
  {
    id: 'case-7',
    caseNumber: '۱۴۰۳۰۳۸۸',
    title: 'تخلیه عین مستأجره تجاری به جهت انتقال به غیر بدون اذن مالک',
    domain: 'REAL_ESTATE',
    status: 'CLOSED',
    courtBranch: 'شعبه ۵ دادگاه تجدیدنظر استان تهران',
    opposingParty: 'فروشگاه زنجیره‌ای نگین',
    claimAmountRial: 28000000000,
    summary:
      'رأی قطعی مبنی بر تخلیه واحد تجاری و پرداخت اجرت‌المثل ایام تصرف به نفع موکل صادر و اجرا شد.',
    filedShamsi: '۱۴۰۳/۰۲/۱۴',
    clientId: 'cli-7',
    assigneeName: 'سعید نقدی',
  },
  {
    id: 'case-8',
    caseNumber: '۱۴۰۳۰۲۹۱',
    title: 'مطالبه خسارت فسخ قرارداد پیش‌فروش واحد مسکونی پاسداران',
    domain: 'CIVIL',
    status: 'CLOSED',
    courtBranch: 'شعبه ۹ دادگاه عمومی حقوقی تهران',
    opposingParty: 'تعاونی مسکن افق نوین',
    claimAmountRial: 54000000000,
    summary:
      'حکم قطعی به پرداخت اصل ثمن به نرخ روز مطابق رأی وحدت رویه ۷۳۳ دیوان عالی کشور صادر و وصول گردید.',
    filedShamsi: '۱۴۰۳/۰۱/۲۵',
    clientId: 'cli-8',
    assigneeName: 'دکتر نیما شجاعی',
  },
];

export const INITIAL_DOCUMENTS: CaseDocument[] = [
  {
    id: 'doc-1',
    caseId: 'case-1',
    title: 'مبایعه‌نامه رسمی واحد تجاری مجتمع ونک (کد رهگیری ۹۸۴۲)',
    category: 'CONTRACT',
    fileName: 'mobayenameh_vanak_9842.pdf',
    fileSizeKb: 1840,
    uploadedShamsi: '۱۴۰۳/۰۹/۱۵',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'مبایعه‌نامه شماره ۹۸۴۲ مورخ ۱۴۰۱/۱۱/۱۸ — فروشنده: شرکت توسعه عمران پارسیان، خریدار: آقای محمد رضایی به کدملی ۰۰۷۸۴۵۱۲۳۹. مورد معامله: شش‌دانگ یک باب واحد تجاری به مساحت ۶۸ متر مربع واقع در پلاک ثبتی ۲۴۵۱/۸۸ بخش ۱۱ تهران به ثمن معامله ۱۸۵,۰۰۰,۰۰۰,۰۰۰ ریال. مطابق ماده ۵ قرارداد، فروشنده متعهد است حداکثر تا تاریخ ۱۴۰۲/۱۲/۲۰ نسبت به اخذ پایان‌کار و تنظیم سند رسمی اقدام نماید و در صورت تأخیر، روزانه مبلغ ۲۵,۰۰۰,۰۰۰ ریال به‌عنوان وجه التزام پرداخت کند.',
      confidencePercent: 98.4,
      extractedParties: ['محمد رضایی', 'شرکت توسعه عمران پارسیان'],
      extractedDates: ['۱۴۰۱/۱۱/۱۸', '۱۴۰۲/۱۲/۲۰'],
      extractedAmounts: ['۱۸۵,۰۰۰,۰۰۰,۰۰۰ ریال', 'روزانه ۲۵,۰۰۰,۰۰۰ ریال وجه التزام'],
      keyReferences: ['پلاک ثبتی ۲۴۵۱/۸۸', 'کد رهگیری ۹۸۴۲', 'ماده ۵ تعهد تنظیم سند'],
    },
  },
  {
    id: 'doc-2',
    caseId: 'case-1',
    title: 'ابلاغیه تعیین وقت رسیدگی شعبه ۱۲ دادگاه حقوقی',
    category: 'JUDICIAL_NOTICE',
    fileName: 'sana_eblaghieh_14030754.pdf',
    fileSizeKb: 420,
    uploadedShamsi: '۱۴۰۳/۰۹/۱۴',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'سامانه ابلاغ الکترونیک قضایی (ثنا) — شماره پرونده ۱۴۰۰۹۹۸۲۱۱۰۳۰۷۵۴. مخاطب: سعید نقدی (وکیل خواهان). وقت رسیدگی جهت ادای توضیحات و بررسی پاسخ استعلام ثبتی برای روز شنبه ۱۴۰۳/۰۹/۲۴ ساعت ۱۰:۳۰ صبح در شعبه ۱۲ دادگاه عمومی حقوقی مجتمع قضایی شهید صدر تعیین گردید.',
      confidencePercent: 99.2,
      extractedParties: ['سعید نقدی', 'شعبه ۱۲ دادگاه عمومی حقوقی'],
      extractedDates: ['۱۴۰۳/۰۹/۲۴ ساعت ۱۰:۳۰'],
      extractedAmounts: [],
      keyReferences: ['پرونده ۱۴۰۳۰۷۵۴', 'مجتمع قضایی شهید صدر'],
    },
  },
  {
    id: 'doc-3',
    caseId: 'case-2',
    title: 'گواهی عدم پرداخت ۳ فقره چک صیادی شرکت سپهر صنعت',
    category: 'PETITION',
    fileName: 'check_returned_certificates.pdf',
    fileSizeKb: 960,
    uploadedShamsi: '۱۴۰۳/۰۹/۱۱',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'گواهی عدم پرداخت بانک ملت شعبه بخارست — شناسه صیادی ۱۶ رقمی ۴۰۳۸۱۲۹۴۵۶۷۱۲۳۴۵ به مبلغ ۳۲,۰۰۰,۰۰۰,۰۰۰ ریال، ۴۰۳۸۱۲۹۴۵۶۷۱۲۳۴۶ به مبلغ ۳۱,۰۰۰,۰۰۰,۰۰۰ ریال و ۴۰۳۸۱۲۹۴۵۶۷۱۲۳۴۷ به مبلغ ۳۱,۰۰۰,۰۰۰,۰۰۰ ریال به علت کسری موجودی صادر گردید. جمع کل مطالبات: ۹۴,۰۰۰,۰۰۰,۰۰۰ ریال.',
      confidencePercent: 97.8,
      extractedParties: ['شرکت صنعتی پارس‌نگار', 'شرکت بازرگانی سپهر صنعت'],
      extractedDates: ['۱۴۰۳/۰۷/۳۰', '۱۴۰۳/۰۸/۰۲'],
      extractedAmounts: ['۹۴,۰۰۰,۰۰۰,۰۰۰ ریال'],
      keyReferences: ['کد رهگیری گواهی عدم پرداخت ۸۹۴۵۱۲', 'ماده ۵ قانون صدور چک اصلاحی ۱۴۰۰'],
    },
  },
  {
    id: 'doc-4',
    caseId: 'case-4',
    title: 'احضاریه و خلاصه گزارش ضابطین شعبه ۴ بازپرسی',
    category: 'JUDICIAL_NOTICE',
    fileName: 'bazporsi_branch4_notice.pdf',
    fileSizeKb: 615,
    uploadedShamsi: '۱۴۰۳/۰۹/۱۲',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'شعبه ۴ بازپرسی دادسرای عمومی و انقلاب ناحیه ۳ تهران — متهم: بهرام شریفی. موضوع اتهام: خیانت در امانت نسبت به وجوه موضوع قرارداد مضاربه مورخ ۱۴۰۲/۰۳/۱۰. مهلت ارائه لایحه دفاعیه و مستندات تسویه مالی حداکثر تا تاریخ ۱۴۰۳/۰۹/۱۹ تعیین شده است.',
      confidencePercent: 96.9,
      extractedParties: ['بهرام شریفی', 'حامد رستگاری'],
      extractedDates: ['۱۴۰۲/۰۳/۱۰', '۱۴۰۳/۰۹/۱۹'],
      extractedAmounts: ['۴۵,۰۰۰,۰۰۰,۰۰۰ ریال'],
      keyReferences: ['ماده ۶۷۴ قانون مجازات اسلامی (تعزیرات)', 'شعبه ۴ بازپرسی ناحیه ۳'],
    },
  },
  {
    id: 'doc-5',
    caseId: 'case-3',
    title: 'نظریه هیئت کارشناسان رسمی دادگستری در خصوص تأخیر پروژه',
    category: 'COURT_RULING',
    fileName: 'karshenasi_report_14030642.pdf',
    fileSizeKb: 2450,
    uploadedShamsi: '۱۴۰۳/۰۹/۰۸',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'هیئت سه‌نفره کارشناسان رسمی راه و ساختمان پس از بازدید میدانی اعلام می‌دارد پروژه مشارکت در ساخت به دلیل قصور سازنده در تأمین مصالح دارای ۱۴ ماه تأخیر غیرمجاز بوده و پیشرفت فیزیکی فعلی ۷۴ درصد برآورد می‌شود.',
      confidencePercent: 98.1,
      extractedParties: ['مهناز کریمی', 'کاوه محمدی'],
      extractedDates: ['۱۴۰۳/۰۹/۰۵'],
      extractedAmounts: ['وجه التزام قراردادی ۶۲,۰۰۰,۰۰۰,۰۰۰ ریال'],
      keyReferences: ['ماده ۲۳۰ قانون مدنی', 'پیشرفت فیزیکی ۷۴٪'],
    },
  },
  {
    id: 'doc-6',
    caseId: 'case-5',
    title: 'پیش‌نویس متمم قرارداد مشارکت در ساخت پروژه فرشته',
    category: 'CONTRACT',
    fileName: 'fereshteh_addendum_v2.docx',
    fileSizeKb: 510,
    uploadedShamsi: '۱۴۰۳/۰۹/۱۳',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'متمم شماره ۲ قرارداد مشارکت در ساخت پلاک ثبتی ۱۱۲۰ فرشته میان شرکت ساختمانی آریاسازه گستر و مالکین. اصلاح بند ۹ (تعدیل هزینه‌های مصالح مطابق شاخص فهرست‌بهای سازمان برنامه) و تعیین داور اختصاصی کانون وکلا در صورت بروز اختلاف.',
      confidencePercent: 99.5,
      extractedParties: ['شرکت ساختمانی آریاسازه گستر', 'مالکین پلاک ۱۱۲۰'],
      extractedDates: ['۱۴۰۳/۰۹/۱۳'],
      extractedAmounts: ['۳۱۰,۰۰۰,۰۰۰,۰۰۰ ریال'],
      keyReferences: ['پلاک ثبتی ۱۱۲۰', 'شرط داوری ماده ۴۵۴ ق.آ.د.م'],
    },
  },
  {
    id: 'doc-7',
    caseId: 'case-7',
    title: 'دادنامه قطعی شعبه ۵ دادگاه تجدیدنظر استان تهران',
    category: 'COURT_RULING',
    fileName: 'final_verdict_14030388.pdf',
    fileSizeKb: 780,
    uploadedShamsi: '۱۴۰۳/۰۸/۰۵',
    ocrStatus: 'COMPLETED',
    ocr: {
      extractedText:
        'دادگاه تجدیدنظر استان تهران با رد تجدیدنظرخواهی محکوم‌علیه، دادنامه بدوی مبنی بر تخلیه واحد تجاری مجتمع آفتاب پایتخت به استناد ماده ۱۹ قانون روابط موجر و مستأجر مصوب ۱۳۵۶ عیناً تأیید و استوار می‌نماید. این رأی قطعی است.',
      confidencePercent: 99.1,
      extractedParties: ['مجتمع تجاری آفتاب پایتخت', 'فروشگاه زنجیره‌ای نگین'],
      extractedDates: ['۱۴۰۳/۰۸/۰۱'],
      extractedAmounts: ['۲۸,۰۰۰,۰۰۰,۰۰۰ ریال'],
      keyReferences: ['ماده ۱۹ قانون روابط موجر و مستأجر ۱۳۵۶'],
    },
  },
];

export const INITIAL_APPROVALS: ApprovalRequest[] = [
  {
    id: 'apr-1',
    missionId: 'mis-101',
    caseId: 'case-1',
    caseNumber: '۱۴۰۳۰۷۵۴',
    caseTitle: 'الزام به تنظیم سند رسمی و تحویل واحد تجاری مجتمع ونک',
    actionTitle: 'ثبت لایحه دفاعیه تکمیلی پرونده ۱۴۰۳۰۷۵۴ در سامانه ثنا',
    missionType: 'SANA_FILING',
    targetGateway: 'درگاه الکترونیک سامانه ثنا (عدل‌ایران)',
    requestedBy: 'دستیار هوشمند حقوقی (درخواست دکتر نیما شجاعی)',
    impactSummary:
      'ثبت رسمی لایحه دفاعیه به شعبه ۱۲ دادگاه حقوقی تهران پیش از جلسه رسیدگی ۱۴۰۳/۰۹/۲۴. این اقدام دارای اثر مستقیم قضایی است و نیازمند بررسی متن و امضای تأیید وکیل سعید نقدی است.',
    editableDraft: `ریاست محترم شعبه ۱۲ دادگاه عمومی حقوقی تهران
با سلام و احترام

عطف به پرونده کلاسه ۱۴۰۳۰۷۵۴ مطروحه در آن شعبه محترم و پیرو ابلاغیه وقت رسیدگی مورخ ۱۴۰۳/۰۹/۲۴، به وکالت از خواهان آقای محمد رضایی، لایحه تکمیلی دفاعی به شرح ذیل تقدیم حضور می‌گردد:

۱. به موجب مبایعه‌نامه رسمی دارای کد رهگیری ۹۸۴۲ مورخ ۱۴۰۱/۱۱/۱۸، خوانده (شرکت توسعه عمران پارسیان) متعهد به انتقال رسمی شش‌دانگ واحد تجاری پلاک ثبتی ۲۴۵۱/۸۸ حداکثر تا تاریخ ۱۴۰۲/۱۲/۲۰ گردیده و بیش از ۹۰ درصد ثمن معامله مطابق رسیدهای بانکی پیوست پرداخت شده است.
۲. به استناد مواد ۲۱۹، ۲۲۰ و ۳۶۲ قانون مدنی، عقود واقع‌شده بر طبق قانون میان متعاملین و قائم‌مقام آن‌ها لازم‌الاتباع بوده و با وقوع بیع صحیح، بایع ملزم به تسلیم مبیع و تنظیم سند رسمی انتقال است.
۳. نظر به تصریح ماده ۵ مبایعه‌نامه مبنی بر پرداخت روزانه ۲۵,۰۰۰,۰۰۰ ریال وجه التزام و مستند به ماده ۲۳۰ قانون مدنی، خوانده ملزم به جبران خسارت قراردادی تا تاریخ اجرای حکم می‌باشد.

بنا به مراتب معروض، صدور حکم شایسته مبنی بر الزام خوانده به اخذ پایان‌کار، تنظیم سند رسمی انتقال و پرداخت خسارت تأخیر و خسارات دادرسی مورد استدعاست.

با تجدید احترام
سعید نقدی — وکیل پایه یک دادگستری`,
    legalCitations: [
      'ماده ۲۱۹ و ۲۲۰ قانون مدنی (اصل لزوم قراردادها)',
      'ماده ۲۳۰ قانون مدنی (اعتبار وجه التزام قراردادی)',
      'ماده ۳۶۲ قانون مدنی (آثار بیع صحیح)',
    ],
    steps: [
      {
        id: 'st-1',
        label: 'تحلیل اوراق پرونده و استخراج OCR مبایعه‌نامه ۹۸۴۲',
        status: 'COMPLETED',
        detail: 'مبالغ، تاریخ تعهد ۱۴۰۲/۱۲/۲۰ و پلاک ثبتی ۲۴۵۱/۸۸ تطبیق داده شد.',
      },
      {
        id: 'st-2',
        label: 'تطبیق با بانک قوانین مدنی و رویه قضایی',
        status: 'COMPLETED',
        detail: 'استناد به مواد ۲۱۹، ۲۲۰، ۲۳۰ و ۳۶۲ قانون مدنی افزوده شد.',
      },
      {
        id: 'st-3',
        label: 'تولید پیش‌نویس لایحه دفاعیه رسمی',
        status: 'COMPLETED',
        detail: 'پیش‌نویس کامل در قالب استاندارد لوایح قضایی تنظیم گردید.',
      },
      {
        id: 'st-4',
        label: 'تأیید وکیل و ارسال به درگاه سامانه ثنا',
        status: 'AWAITING_APPROVAL',
        detail: 'متوقف در قفل HITL تا زمان تأیید نهایی جناب آقای سعید نقدی.',
      },
    ],
    riskLevel: 'HIGH',
    status: 'PENDING_LAWYER_APPROVAL',
    submittedShamsi: '۱۴۰۳/۰۹/۱۶ - ۰۹:۱۵',
  },
  {
    id: 'apr-2',
    missionId: 'mis-102',
    caseId: 'case-2',
    caseNumber: '۱۴۰۳۰۸۱۹',
    caseTitle: 'مطالبه وجه چک‌های صیادی و خسارت تأخیر تأدیه قرارداد تجهیزات',
    actionTitle: 'ثبت دادخواست فوری صدور قرار تأمین خواسته در سامانه ثنا',
    missionType: 'SANA_FILING',
    targetGateway: 'درگاه الکترونیک سامانه ثنا (عدل‌ایران)',
    requestedBy: 'دستیار هوشمند حقوقی (درخواست دکتر نیما شجاعی)',
    impactSummary:
      'درخواست توقیف اموال و حساب‌های بانکی شرکت بازرگانی سپهر صنعت به مبلغ ۹۴ میلیارد ریال بدون تودیع خسارت احتمالی به استناد چک‌های واخواست‌شده.',
    editableDraft: `ریاست محترم شعبه ۴ دادگاه تخصصی امور تجاری تهران
با سلام و احترام

به وکالت از شرکت صنعتی پارس‌نگار (سهامی خاص) و پیرو پرونده کلاسه ۱۴۰۳۰۸۱۹، نظر به برگشت خوردن سه فقره چک صیادی به جمع مبلغ ۹۴,۰۰۰,۰۰۰,۰۰۰ ریال و صدور گواهی عدم پرداخت در مهلت قانونی، به استناد بند ج ماده ۱۰۸ قانون آیین دادرسی مدنی و ماده ۲ قانون صدور چک، تقاضای صدور فوری قرار تأمین خواسته (بدون نیاز به تودیع خسارت احتمالی) و اجرای آن پیش از ابلاغ نسبت به حساب‌های بانکی و اموال منقول و غیرمنقول خوانده مورد استدعاست.

سعید نقدی — وکیل پایه یک دادگستری`,
    legalCitations: [
      'بند ج ماده ۱۰۸ قانون آیین دادرسی مدنی (تأمین خواسته اسناد تجاری)',
      'ماده ۵۲۲ قانون آیین دادرسی مدنی (خسارت تأخیر تأدیه)',
      'قانون اصلاح قانون صدور چک مصوب ۱۴۰۰',
    ],
    steps: [
      {
        id: 'st-21',
        label: 'بررسی گواهی عدم پرداخت ۳ فقره چک صیادی',
        status: 'COMPLETED',
        detail: 'مجموع ۹۴ میلیارد ریال و تاریخ‌های سررسید راستی‌آزمایی شد.',
      },
      {
        id: 'st-22',
        label: 'تنظیم متن دادخواست تأمین خواسته فوری',
        status: 'COMPLETED',
        detail: 'درخواست معافیت از خسارت احتمالی مستند به اسناد تجاری درج شد.',
      },
      {
        id: 'st-23',
        label: 'تأیید وکیل جهت ثبت رسمی در ثنا',
        status: 'AWAITING_APPROVAL',
        detail: 'نیازمند تأیید نهایی وکیل مدیر دفتر.',
      },
    ],
    riskLevel: 'HIGH',
    status: 'PENDING_LAWYER_APPROVAL',
    submittedShamsi: '۱۴۰۳/۰۹/۱۶ - ۱۰:۰۵',
  },
  {
    id: 'apr-3',
    missionId: 'mis-103',
    caseId: 'case-4',
    caseNumber: '۱۴۰۳۰۹۰۳',
    caseTitle: 'دفاع در پرونده کیفری اتهام خیانت در امانت و انتقال مال غیر',
    actionTitle: 'تقدیم لایحه دفاعیه درخواست قرار منع تعقیب به شعبه ۴ بازپرسی',
    missionType: 'SANA_FILING',
    targetGateway: 'درگاه الکترونیک سامانه ثنا (دادسرای ناحیه ۳)',
    requestedBy: 'دستیار هوشمند حقوقی (خودکار بر اساس مهلت ۱۴۰۳/۰۹/۱۹)',
    impactSummary:
      'ارسال لایحه دفاعیه کیفری پیش از انقضای مهلت بازپرسی به همراه پیوست مکاتبات تسویه حساب مالی موکل بهرام شریفی.',
    editableDraft: `بازپرس محترم شعبه ۴ دادسرای عمومی و انقلاب ناحیه ۳ تهران
با سلام و احترام

به وکالت از آقای بهرام شریفی در پرونده کلاسه ۱۴۰۳۰۹۰۳ با موضوع اتهامی خیانت در امانت، معروض می‌دارد:
۱. اساس روابط مالی فی‌مابین موکل و شاکی مبتنی بر قرارداد مضاربه مدنی مورخ ۱۴۰۲/۰۳/۱۰ بوده و اختلاف ایجادشده صرفاً ناظر به نحوه محاسبه سود و تسویه حساب شراکت است که ماهیتاً حقوقی می‌باشد.
۲. به استناد رأی وحدت رویه شماره ۷۹۰ دیوان عالی کشور و ماده ۶۷۴ قانون مجازات اسلامی (تعزیرات)، رکن اصلی بزه خیانت در امانت، وجود سوءنیت خاص و تصاحب یا تلف عمدی مال امانی به ضرر مالک است که در مانحن‌فیه کاملاً منتفی است.

لذا با عنایت به فقدان عنصر مادی و معنوی بزه انتسابی، صدور قرار منع تعقیب مستند به ماده ۲۶۵ قانون آیین دادرسی کیفری مورد استدعاست.

سعید نقدی — وکیل پایه یک دادگستری`,
    legalCitations: [
      'ماده ۶۷۴ قانون مجازات اسلامی (بخش تعزیرات)',
      'ماده ۲۶۵ قانون آیین دادرسی کیفری (صدور قرار منع تعقیب)',
      'رویه قضایی تفکیک اختلافات حسابداری شراکت از خیانت در امانت',
    ],
    steps: [
      {
        id: 'st-31',
        label: 'استخراج متن احضاریه بازپرسی و مهلت قانونی',
        status: 'COMPLETED',
        detail: 'مهلت نهایی ۱۹ آذر ۱۴۰۳ شناسایی شد.',
      },
      {
        id: 'st-32',
        label: 'تدوین استدلال دفاعی فقدان سوءنیت خاص',
        status: 'COMPLETED',
        detail: 'مستندات تسویه مالی به لایحه پیوست گردید.',
      },
      {
        id: 'st-33',
        label: 'تأیید نهایی وکیل و ثبت در کارتابل دادسرا',
        status: 'AWAITING_APPROVAL',
        detail: 'در انتظار امضای تأیید وکیل سعید نقدی.',
      },
    ],
    riskLevel: 'HIGH',
    status: 'PENDING_LAWYER_APPROVAL',
    submittedShamsi: '۱۴۰۳/۰۹/۱۶ - ۱۱:۲۰',
  },
  {
    id: 'apr-4',
    missionId: 'mis-104',
    caseId: 'case-5',
    caseNumber: '۱۴۰۳۰۵۱۰',
    caseTitle: 'تنظیم و تنفیذ متمم قرارداد مشارکت در ساخت پروژه فرشته',
    actionTitle: 'ارسال نسخه نهایی متمم قرارداد مشارکت به شرکت آریاسازه گستر',
    missionType: 'CONTRACT_FINALIZE',
    targetGateway: 'ارسال رسمی به موکل (پورتال امن و ایمیل سازمانی)',
    requestedBy: 'دکتر نیما شجاعی',
    impactSummary:
      'نهایی‌سازی و ارسال نسخه پیشنهادی متمم شماره ۲ قرارداد ۳۱۰ میلیارد ریالی شامل شرط تعدیل و بند داوری اختصاصی به مدیرعامل شرکت موکل.',
    editableDraft: `جناب آقای مهندس مدیرعامل شرکت ساختمانی آریاسازه گستر
با سلام و احترام

نسخه بازنگری‌شده متمم شماره ۲ قرارداد مشارکت در ساخت پلاک ثبتی ۱۱۲۰ فرشته با لحاظ بندهای زیر تقدیم می‌گردد:
- ماده ۱ (تعدیل هزینه‌ها): کلیه تغییرات قیمت مصالح پس از ماه هجدهم بر اساس شاخص رسمی فهرست‌بهای سازمان برنامه و بودجه محاسبه می‌گردد.
- ماده ۲ (شرط داوری): در اجرای ماده ۴۵۴ قانون آیین دادرسی مدنی، حل‌وفصل هرگونه اختلاف ناشی از تفسیر یا اجرای این متمم به داوری مرضی‌الطرفین ارجاع خواهد شد.

خواهشمند است پس از بررسی، زمان جلسه امضا با حضور طرفین را به دفتر وکالت اعلام فرمایید.

دفتر وکالت سعید نقدی`,
    legalCitations: ['ماده ۱۰ قانون مدنی (اصل آزادی قراردادی)', 'ماده ۴۵۴ قانون آیین دادرسی مدنی (داوری)'],
    steps: [
      {
        id: 'st-41',
        label: 'تطبیق بندهای متمم با قرارداد مادر',
        status: 'COMPLETED',
        detail: 'تعارض حقوقی در ماده ۹ رفع شد.',
      },
      {
        id: 'st-42',
        label: 'تأیید وکیل جهت ارسال نسخه نهایی به موکل',
        status: 'AWAITING_APPROVAL',
        detail: 'متوقف تا زمان بازبینی نهایی آقای سعید نقدی.',
      },
    ],
    riskLevel: 'MEDIUM',
    status: 'PENDING_LAWYER_APPROVAL',
    submittedShamsi: '۱۴۰۳/۰۹/۱۵ - ۱۷:۴۰',
  },
  {
    id: 'apr-5',
    missionId: 'mis-105',
    caseId: 'case-1',
    caseNumber: '۱۴۰۳۰۷۵۴',
    caseTitle: 'الزام به تنظیم سند رسمی و تحویل واحد تجاری مجتمع ونک',
    actionTitle: 'ثبت درخواست استعلام آخرین وضعیت ثبتی پلاک ۲۴۵۱/۸۸',
    missionType: 'REGISTRY_INQUIRY',
    targetGateway: 'درگاه استعلامات ثبتی و ثنا',
    requestedBy: 'سارا محمودی (منشی دفتر)',
    impactSummary:
      'ارسال درخواست استعلام بازداشتی یا رهن نبودن پلاک ثبتی ۲۴۵۱/۸۸ پیش از جلسه دادگاه به نام وکیل پرونده.',
    editableDraft: `درخواست استعلام وضعیت ثبتی پلاک ۲۴۵۱/۸۸ بخش ۱۱ تهران
موضوع پرونده کلاسه ۱۴۰۳۰۷۵۴ (شعبه ۱۲ دادگاه حقوقی تهران)
هدف استعلام: احراز آخرین مالکیت رسمی، عدم وجود بازداشت قضایی و بررسی وضعیت فک رهن بانکی پیش از جلسه رسیدگی ۱۴۰۳/۰۹/۲۴.`,
    legalCitations: ['ماده ۲۲ قانون ثبت اسناد و املاک'],
    steps: [
      {
        id: 'st-51',
        label: 'آماده‌سازی فرم استعلام ثبتی با کد پلاک ۲۴۵۱/۸۸',
        status: 'COMPLETED',
        detail: 'اطلاعات ثبتی از سند OCR استخراج شد.',
      },
      {
        id: 'st-52',
        label: 'تأیید وکیل برای ارسال استعلام رسمی',
        status: 'AWAITING_APPROVAL',
        detail: 'در انتظار تأیید نهایی.',
      },
    ],
    riskLevel: 'LOW',
    status: 'PENDING_LAWYER_APPROVAL',
    submittedShamsi: '۱۴۰۳/۰۹/۱۵ - ۱۶:۱۰',
  },
  {
    id: 'apr-6',
    missionId: 'mis-098',
    caseId: 'case-3',
    caseNumber: '۱۴۰۳۰۶۴۲',
    caseTitle: 'مطالبه وجه التزام تأخیر و الزام به ایفای تعهدات قرارداد مشارکت در ساخت',
    actionTitle: 'ثبت لایحه پذیرش نظریه هیئت کارشناسان رسمی در ثنا',
    missionType: 'SANA_FILING',
    targetGateway: 'درگاه الکترونیک سامانه ثنا (عدل‌ایران)',
    requestedBy: 'دستیار هوشمند حقوقی',
    impactSummary: 'اعلام وصول و تأیید نظریه هیئت سه‌نفره کارشناسان رسمی مبنی بر ۱۴ ماه تأخیر غیرمجاز سازنده.',
    editableDraft:
      'ریاست محترم شعبه ۲۸ دادگاه عمومی حقوقی تهران — با احترام، نظریه هیئت سه‌نفره کارشناسان رسمی دادگستری مصون از تعرض بوده و مورد تأیید اینجانب به وکالت از خواهان است. صدور حکم مطابق خواسته مورد استدعاست.',
    legalCitations: ['ماده ۲۶۰ قانون آیین دادرسی مدنی'],
    steps: [
      {
        id: 'st-61',
        label: 'استخراج OCR گزارش کارشناسی',
        status: 'COMPLETED',
        detail: 'میزان تأخیر ۱۴ ماه تأیید شد.',
      },
      {
        id: 'st-62',
        label: 'تأیید وکیل و ثبت در سامانه ثنا',
        status: 'COMPLETED',
        detail: 'کد رهگیری ثبت ثنا: ۱۴۰۳۹۹۴۸۲۱۰۴ دریافت گردید.',
      },
    ],
    riskLevel: 'MEDIUM',
    status: 'APPROVED',
    submittedShamsi: '۱۴۰۳/۰۹/۱۴ - ۱۲:۰۰',
    decidedShamsi: '۱۴۰۳/۰۹/۱۴ - ۱۴:۲۰',
    reviewerName: 'سعید نقدی',
    decisionNote: 'متن دقیق و مستند است؛ در سامانه ثنا ثبت شود.',
  },
];

export const INITIAL_KNOWLEDGE_BASE: LegalKnowledgeArticle[] = [
  {
    id: 'law-1',
    sourceCode: 'قانون مدنی',
    articleNumber: 'ماده ۲۱۹ و ۲۲۰',
    title: 'اصل لزوم قراردادها و تعهدات عرفی و قانونی',
    domain: 'CIVIL',
    content:
      'عقودی که بر طبق قانون واقع شده باشد بین متعاملین و قائم‌مقام آن‌ها لازم‌الاتباع است مگر اینکه به رضای طرفین اقاله یا به علت قانونی فسخ شود. عقود نه فقط متعاملین را به اجرای چیزی که در آن تصریح شده است ملزم می‌نماید بلکه متعاملین به کلیه نتایجی هم که به موجب عرف و عادت یا به موجب قانون از عقد حاصل می‌شود ملزم می‌باشند.',
    keywords: ['قرارداد', 'لزوم', 'فسخ', 'مبایعه‌نامه', 'الزام به تنظیم سند'],
    approvedYear: '۱۳۰۷',
  },
  {
    id: 'law-2',
    sourceCode: 'قانون مدنی',
    articleNumber: 'ماده ۲۳۰',
    title: 'اعتبار قطعی وجه التزام قراردادی',
    domain: 'CIVIL',
    content:
      'اگر در ضمن معامله شرط شده باشد که در صورت تخلف، متخلف مبلغی به عنوان خسارت تأدیه نماید، حاکم نمی‌تواند او را به بیشتر یا کمتر از آنچه که ملزم شده است محکوم کند.',
    keywords: ['وجه التزام', 'خسارت تأخیر', 'مشارکت در ساخت', 'تخلف'],
    approvedYear: '۱۳۰۷',
  },
  {
    id: 'law-3',
    sourceCode: 'دیوان عالی کشور',
    articleNumber: 'رأی وحدت رویه ۷۳۳',
    title: 'مطالبه خسارت به نرخ روز در بیع فاسد یا مستحق‌للغیر',
    domain: 'REAL_ESTATE',
    content:
      'در صورتی که بیع به علت مستحق‌للغیر درآوردن مبیع باطل باشد و خریدار جاهل به فساد معامله باشد، فروشنده علاوه بر رد ثمن، ملزم به جبران خسارت وارده به خریدار بر مبنای قیمت روز مبیع مشابه خواهد بود.',
    keywords: ['وحدت رویه', '۷۳۳', 'قیمت روز', 'ملکی', 'مستحق للغیر', 'فساد بیع'],
    approvedYear: '۱۳۹۳',
  },
  {
    id: 'law-4',
    sourceCode: 'قانون آیین دادرسی مدنی',
    articleNumber: 'ماده ۵۲۲',
    title: 'شرایط مطالبه خسارت تأخیر تأدیه دیون پولی',
    domain: 'COMMERCIAL',
    content:
      'در دعاویی که موضوع آن دین و از نوع وجه رایج بوده و با مطالبه داین و تمکن مدیون، مدیون امتناع از پرداخت نموده، در صورت تغییر فاحش شاخص قیمت سالانه از زمان سررسید تا هنگام پرداخت و پس از مطالبه طلبکار، دادگاه با رعایت تناسب تغییر شاخص سالانه که توسط بانک مرکزی تعیین می‌گردد محاسبه و مورد حکم قرار خواهد داد.',
    keywords: ['خسارت تأخیر تأدیه', 'بانک مرکزی', 'مطالبه وجه', 'چک'],
    approvedYear: '۱۳۷۹',
  },
  {
    id: 'law-5',
    sourceCode: 'قانون اصلاح قانون صدور چک',
    articleNumber: 'ماده ۲ و ۵ اصلاحی',
    title: 'اجراییه مستقیم و مسدودی حساب‌های صادرکننده چک صیادی',
    domain: 'COMMERCIAL',
    content:
      'دارنده چک صیادی پس از دریافت گواهی عدم پرداخت دارای کد رهگیری، علاوه بر امکان درخواست صدور اجرائیه مستقیم از دادگاه صالح بدون پرداخت هزینه دادرسی کامل، می‌تواند تقاضای صدور قرار تأمین خواسته بدون تودیع خسارت احتمالی را نیز مطرح نماید.',
    keywords: ['چک صیادی', 'گواهی عدم پرداخت', 'تأمین خواسته', 'اجرائیه'],
    approvedYear: '۱۴۰۰',
  },
  {
    id: 'law-6',
    sourceCode: 'دیوان عالی کشور',
    articleNumber: 'رأی وحدت رویه ۸۱۲',
    title: 'مبدأ محاسبه خسارت تأخیر تأدیه چک از تاریخ سررسید',
    domain: 'COMMERCIAL',
    content:
      'خسارت تأخیر تأدیه وجه چک، بر اساس تبصره الحاقی به ماده ۲ قانون صدور چک، از تاریخ سررسید چک محاسبه می‌شود نه از تاریخ تقدیم دادخواست یا مطالبه رسمی.',
    keywords: ['وحدت رویه', '۸۱۲', 'چک', 'تأخیر تأدیه', 'تاریخ سررسید'],
    approvedYear: '۱۴۰۰',
  },
  {
    id: 'law-7',
    sourceCode: 'قانون مجازات اسلامی (تعزیرات)',
    articleNumber: 'ماده ۶۷۴',
    title: 'ارکان بزه خیانت در امانت و شرط سوءنیت خاص',
    domain: 'CRIMINAL',
    content:
      'هرگاه اموال منقول یا غیرمنقول یا نوشته‌هایی از قبیل سفته و چک و قبض و نظایر آن به عنوان اجاره یا امانت یا رهن یا برای وکالت یا هر کار با اجرت یا بی‌اجرت به کسی داده شده و بنا بر این بوده است که اشیاء مذکور مسترد شود یا به مصرف معینی برسد و شخصی که آن اشیاء نزد او بوده آن‌ها را به ضرر مالکین یا متصرفین آن‌ها استعمال یا تصاحب یا تلف یا مفقود نماید به حبس محکوم خواهد شد.',
    keywords: ['خیانت در امانت', 'سوءنیت', 'کیفری', 'منع تعقیب', 'مضاربه'],
    approvedYear: '۱۳۷۵',
  },
  {
    id: 'law-8',
    sourceCode: 'قانون ثبت اسناد و املاک',
    articleNumber: 'ماده ۲۲',
    title: 'اعتبار مالکیت رسمی ثبت‌شده در دفتر املاک',
    domain: 'REAL_ESTATE',
    content:
      'همین که ملکی مطابق قانون در دفتر املاک به ثبت رسید دولت فقط کسی را که ملک به اسم او ثبت شده و یا کسی را که ملک مزبور به او منتقل گردیده و این انتقال نیز در دفتر املاک به ثبت رسیده یا اینکه ملک مزبور از مالک رسمی ارثاً به او رسیده باشد مالک خواهد شناخت.',
    keywords: ['ثبت اسناد', 'پلاک ثبتی', 'مالک رسمی', 'الزام به تنظیم سند'],
    approvedYear: '۱۳۱۰',
  },
];

const TODAY_KEY = addDaysFromTodayKey(0);
const TOMORROW_KEY = addDaysFromTodayKey(1);
const IN_3_DAYS_KEY = addDaysFromTodayKey(3);
const IN_6_DAYS_KEY = addDaysFromTodayKey(6);
const IN_12_DAYS_KEY = addDaysFromTodayKey(12);

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'cal-1',
    caseId: 'case-4',
    caseNumber: '۱۴۰۳۰۹۰۳',
    clientId: 'cli-4',
    clientName: 'امیرحسین مرادی',
    title: 'آخرین مهلت تقدیم لایحه دفاعیه شعبه ۴ بازپرسی',
    eventType: 'APPEAL_DEADLINE',
    source: 'NOTICE_SYSTEM',
    status: 'SCHEDULED',
    shamsiDate: TODAY_KEY,
    timeLabel: '۱۴:۰۰',
    location: 'دادسرای عمومی و انقلاب ناحیه ۳ تهران',
    priority: 'فوری',
    priorityLevel: 'URGENT',
    notes: 'لایحه دفاعیه در کارتابل تأییدیه‌های در انتظار آماده امضای وکیل است.',
    externalRef: 'NOT-1405-8812',
    reminders: [
      { id: 'rem-1', offsetMinutes: 60, channel: 'IN_APP', status: 'PENDING' },
      { id: 'rem-2', offsetMinutes: 180, channel: 'SMS', status: 'PENDING' },
    ],
    linkedConversationId: 'conv-exec',
    linkedCardMessageId: 'omsg-card-1',
  },
  {
    id: 'cal-2',
    caseId: 'case-2',
    caseNumber: '۱۴۰۳۰۸۱۹',
    clientId: 'cli-2',
    clientName: 'شرکت صنعتی پارس‌نگار (سهامی خاص)',
    title: 'جلسه رسیدگی و ارائه اصول چک‌های صیادی',
    eventType: 'HEARING',
    source: 'NOTICE_SYSTEM',
    status: 'SCHEDULED',
    shamsiDate: TOMORROW_KEY,
    timeLabel: '۰۹:۳۰',
    location: 'شعبه ۴ دادگاه تخصصی امور تجاری تهران',
    priority: 'فوری',
    priorityLevel: 'URGENT',
    notes: 'همراه داشتن اصل ۳ فقره چک صیادی و گواهی عدم پرداخت الزامی است.',
    externalRef: 'NOT-1405-8840',
    reminders: [
      { id: 'rem-3', offsetMinutes: 1440, channel: 'TELEGRAM', status: 'PENDING' },
      { id: 'rem-4', offsetMinutes: 60, channel: 'IN_APP', status: 'PENDING' },
    ],
  },
  {
    id: 'cal-3',
    caseId: 'case-1',
    caseNumber: '۱۴۰۳۰۷۵۴',
    clientId: 'cli-1',
    clientName: 'محمد رضایی',
    title: 'جلسه رسیدگی پرونده الزام به تنظیم سند مجتمع ونک',
    eventType: 'HEARING',
    source: 'MANUAL',
    status: 'SCHEDULED',
    shamsiDate: IN_3_DAYS_KEY,
    timeLabel: '۱۰:۳۰',
    location: 'شعبه ۱۲ دادگاه عمومی حقوقی (مجتمع شهید صدر)',
    priority: 'مهم',
    priorityLevel: 'IMPORTANT',
    notes: 'پاسخ استعلام ثبتی پلاک ۲۴۵۱/۸۸ و لایحه دفاعیه تکمیلی ارائه شود.',
    reminders: [
      { id: 'rem-5', offsetMinutes: 1440, channel: 'BALE', status: 'PENDING' },
    ],
    linkedConversationId: 'conv-case-1',
    linkedCardMessageId: 'omsg-card-2',
  },
  {
    id: 'cal-4',
    caseId: 'case-5',
    caseNumber: '۱۴۰۳۰۵۱۰',
    clientId: 'cli-5',
    clientName: 'شرکت ساختمانی آریاسازه گستر',
    title: 'جلسه نهایی‌سازی و امضای متمم قرارداد مشارکت فرشته',
    eventType: 'CLIENT_MEETING',
    source: 'MANUAL',
    status: 'SCHEDULED',
    shamsiDate: IN_6_DAYS_KEY,
    timeLabel: '۱۶:۰۰',
    location: 'دفتر وکالت سعید نقدی — اتاق جلسات',
    priority: 'عادی',
    priorityLevel: 'NORMAL',
    notes: 'حضور مدیرعامل شرکت آریاسازه گستر و نماینده مالکین.',
    reminders: [
      { id: 'rem-6', offsetMinutes: 60, channel: 'IN_APP', status: 'PENDING' },
    ],
  },
  {
    id: 'cal-5',
    caseId: 'case-3',
    caseNumber: '۱۴۰۳۰۶۴۲',
    clientId: 'cli-3',
    clientName: 'مهناز کریمی',
    title: 'تماس با کارشناس رسمی درباره محاسبه وجه التزام',
    eventType: 'EXPERT_CALL',
    source: 'MANUAL',
    status: 'SCHEDULED',
    shamsiDate: IN_12_DAYS_KEY,
    timeLabel: '۱۱:۰۰',
    location: 'تماس تلفنی / هماهنگی دفتر',
    priority: 'مهم',
    priorityLevel: 'IMPORTANT',
    notes: 'محاسبه دقیق وجه التزام ۱۴ ماهه مطابق نظریه کارشناسان رسمی.',
    reminders: [],
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actorName: 'سعید نقدی',
    actorRole: 'MANAGING_LAWYER',
    actorRoleLabel: 'وکیل پایه یک مدیر',
    actionCode: 'APPROVAL_EXECUTED',
    targetEntity: 'ApprovalRequest',
    targetId: 'apr-6',
    summary: 'تأیید نهایی لایحه پذیرش نظریه هیئت کارشناسان پرونده ۱۴۰۳۰۶۴۲ و صدور مجوز ثبت در سامانه ثنا.',
    timestampShamsi: '۱۴۰۳/۰۹/۱۴ - ۱۴:۲۰',
  },
  {
    id: 'aud-2',
    actorName: 'دکتر نیما شجاعی',
    actorRole: 'LEGAL_EXPERT',
    actorRoleLabel: 'کارشناس ارشد حقوقی',
    actionCode: 'AI_MISSION_QUEUED',
    targetEntity: 'ApprovalRequest',
    targetId: 'apr-1',
    summary: 'تولید پیش‌نویس لایحه دفاعیه پرونده ۱۴۰۳۰۷۵۴ و ارسال به کارتابل تأیید وکیل (HITL).',
    timestampShamsi: '۱۴۰۳/۰۹/۱۶ - ۰۹:۱۵',
  },
  {
    id: 'aud-3',
    actorName: 'سارا محمودی',
    actorRole: 'SECRETARY',
    actorRoleLabel: 'منشی دفتر',
    actionCode: 'DOCUMENT_OCR_COMPLETED',
    targetEntity: 'CaseDocument',
    targetId: 'doc-1',
    summary: 'بارگذاری مبایعه‌نامه ۹۸۴۲ در پرونده ۱۴۰۳۰۷۵۴ و استخراج خودکار موجودیت‌ها با دقت ۹۸.۴٪.',
    timestampShamsi: '۱۴۰۳/۰۹/۱۵ - ۱۱:۳۰',
  },
];

export const INITIAL_RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: 'act-1',
    title: 'ثبت سند جدید در پرونده ۱۴۰۳۰۷۵۴',
    timeAgo: '۲ ساعت پیش',
    type: 'DOCUMENT',
    relatedRoute: '/documents',
  },
  {
    id: 'act-2',
    title: 'ایجاد موکل جدید: محمد رضایی',
    timeAgo: '۳ ساعت پیش',
    type: 'CLIENT',
    relatedRoute: '/clients',
  },
  {
    id: 'act-3',
    title: 'تکمیل مأموریت: تهیه لایحه دفاعیه (در انتظار تأیید)',
    timeAgo: '۴ ساعت پیش',
    type: 'MISSION',
    relatedRoute: '/approvals',
  },
  {
    id: 'act-4',
    title: 'ارجاع پرونده ۱۴۰۳۰۸۱۹ به کارشناس حقوقی',
    timeAgo: '۵ ساعت پیش',
    type: 'ASSIGNMENT',
    relatedRoute: '/cases',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'ASSISTANT',
    content:
      'سلام آقای نقدی! دستیار هوشمند حقوقی دفتر وکالت آماده است. می‌توانید پرونده موردنظر را انتخاب کنید تا تحلیل حقوقی، جست‌وجو در قوانین و آرای وحدت رویه، یا تولید پیش‌نویس لایحه و دادخواست را برایتان انجام دهم. هر اقدام دارای اثر حقوقی یا ثبت در سامانه ثنا پیش از اجرا در کارتابل «تأییدیه‌های در انتظار» به رویت و تأیید نهایی شما خواهد رسید.',
    timestampShamsi: '۱۴۰۳/۰۹/۱۶ - ۰۹:۰۰',
    citations: ['قانون مدنی', 'آرای وحدت رویه دیوان عالی کشور', 'سیاست نظارت وکیل (HITL)'],
  },
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'int-sana',
    name: 'درگاه سامانه ثنا و عدل‌ایران',
    description: 'استعلام وضعیت پرونده، دریافت ابلاغیه‌های الکترونیک و ارسال پیش‌نویس لوایح پس از تأیید وکیل',
    endpoint: 'https://adliran-gateway.local/api/v1',
    enabled: true,
    requiresLawyerApproval: true,
    lastSyncShamsi: '۱۴۰۳/۰۹/۱۶ - ۱۰:۳۰',
  },
  {
    id: 'int-ocr',
    name: 'موتور پردازش اسناد و OCR فارسی (سرویس محلی Python)',
    description: 'استخراج متن فارسی، تاریخ‌های شمسی، مبالغ، شماره پلاک ثبتی و کد رهگیری از اسناد اسکن‌شده',
    endpoint: 'http://127.0.0.1:8001/ai/ocr',
    enabled: true,
    requiresLawyerApproval: false,
    lastSyncShamsi: '۱۴۰۳/۰۹/۱۶ - ۱۰:۴۵',
  },
  {
    id: 'int-rag',
    name: 'بانک محلی قوانین و آرای وحدت رویه (RAG Engine)',
    description: 'جست‌وجوی معنایی در قوانین موضوعه ایران، آرای وحدت رویه دیوان عالی کشور و نظریات مشورتی',
    endpoint: 'http://127.0.0.1:8001/ai/legal-rag',
    enabled: true,
    requiresLawyerApproval: false,
    lastSyncShamsi: '۱۴۰۳/۰۹/۱۵ - ۲۳:۰۰',
  },
  {
    id: 'int-sms',
    name: 'سامانه اطلاع‌رسانی و یادآوری موکلان',
    description: 'ارسال یادآوری جلسات دادگاه و گزارش پیشرفت پرونده به موکلان پس از تأیید دفتر',
    endpoint: 'http://127.0.0.1:8000/api/v1/notifications',
    enabled: false,
    requiresLawyerApproval: true,
    lastSyncShamsi: '۱۴۰۳/۰۹/۱۴ - ۱۸:۱۵',
  },
];

export const INITIAL_GOVERNANCE_POLICY: OfficeGovernancePolicy = {
  requireApprovalForSana: true,
  requireApprovalForClientNotice: true,
  requireApprovalForContracts: true,
  autoRunPersianOcr: true,
  archiveRetentionYears: 10,
};

const NOW_TS = getNowShamsiTehranTimestamp();

export const INITIAL_CHAT_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-announcements',
    type: 'CHANNEL',
    title: 'اطلاعیه‌ها و بخشنامه‌های دفتر',
    description: 'کانال رسمی یک‌طرفه مدیریت دفتر جهت ابلاغ دستورالعمل‌ها، رویه‌های قضایی و برنامه‌های هفتگی',
    unreadCount: 1,
    pinnedMessageId: 'omsg-ch-1',
    members: [
      { userId: 'usr-saeed', role: 'OWNER', joinedShamsi: TODAY_KEY },
      { userId: 'usr-nima', role: 'MEMBER', joinedShamsi: TODAY_KEY },
      { userId: 'usr-sara', role: 'MEMBER', joinedShamsi: TODAY_KEY },
    ],
    updatedShamsi: NOW_TS,
  },
  {
    id: 'conv-exec',
    type: 'GROUP',
    title: 'تیم اجرایی و پیگیری مهلت‌ها',
    description: 'هماهنگی روزانه وکیل، کارشناس حقوقی و منشی برای اوقات رسیدگی، ابلاغیه‌ها و لوایح فوری',
    unreadCount: 2,
    pinnedMessageId: 'omsg-card-1',
    members: [
      { userId: 'usr-saeed', role: 'OWNER', joinedShamsi: TODAY_KEY },
      { userId: 'usr-nima', role: 'ADMIN', joinedShamsi: TODAY_KEY },
      { userId: 'usr-sara', role: 'MEMBER', joinedShamsi: TODAY_KEY },
    ],
    updatedShamsi: NOW_TS,
  },
  {
    id: 'conv-case-1',
    type: 'GROUP',
    title: 'پرونده ۱۴۰۳۰۷۵۴ — مجتمع ونک',
    description: 'گروه اختصاصی پرونده الزام به تنظیم سند رسمی آقای محمد رضایی (پلاک ۲۴۵۱/۸۸)',
    caseId: 'case-1',
    caseNumber: '۱۴۰۳۰۷۵۴',
    unreadCount: 0,
    members: [
      { userId: 'usr-saeed', role: 'OWNER', joinedShamsi: TODAY_KEY },
      { userId: 'usr-nima', role: 'MEMBER', joinedShamsi: TODAY_KEY },
    ],
    updatedShamsi: NOW_TS,
  },
  {
    id: 'conv-dm-nima',
    type: 'DIRECT',
    title: 'دکتر نیما شجاعی',
    description: 'گفتگوی مستقیم درباره پژوهش‌های حقوقی و پیش‌نویس لوایح',
    unreadCount: 0,
    members: [
      { userId: 'usr-saeed', role: 'OWNER', joinedShamsi: TODAY_KEY },
      { userId: 'usr-nima', role: 'MEMBER', joinedShamsi: TODAY_KEY },
    ],
    updatedShamsi: NOW_TS,
  },
  {
    id: 'conv-dm-sara',
    type: 'DIRECT',
    title: 'سارا محمودی',
    description: 'گفتگوی مستقیم برای هماهنگی جلسات موکلان و بایگانی اسناد',
    unreadCount: 1,
    members: [
      { userId: 'usr-saeed', role: 'OWNER', joinedShamsi: TODAY_KEY },
      { userId: 'usr-sara', role: 'MEMBER', joinedShamsi: TODAY_KEY },
    ],
    updatedShamsi: NOW_TS,
  },
];

export const INITIAL_OFFICE_CHAT_MESSAGES: OfficeChatMessage[] = [
  {
    id: 'omsg-ch-1',
    conversationId: 'conv-announcements',
    senderId: 'usr-saeed',
    senderName: 'سعید نقدی',
    senderRoleLabel: 'وکیل پایه یک دادگستری (مدیر دفتر)',
    messageType: 'TEXT',
    content:
      'همکاران گرامی؛ از این هفته تمامی ابلاغیه‌های الکترونیک دریافت‌شده از طریق «ورود امن از عدل ایران» به‌صورت خودکار در تقویم اقدامات ثبت می‌شوند. لطفاً پیش از ثبت نهایی هر لایحه، کارتابل تأییدیه‌ها را بررسی فرمایید.',
    timestampShamsi: NOW_TS,
  },
  {
    id: 'omsg-ex-1',
    conversationId: 'conv-exec',
    senderId: 'usr-sara',
    senderName: 'سارا محمودی',
    senderRoleLabel: 'مدیر اجرایی و منشی دفتر',
    messageType: 'TEXT',
    content:
      'آقای نقدی، ابلاغیه شعبه ۴ بازپرسی برای پرونده ۱۴۰۳۰۹۰۳ دریافت شد. زمان تحویل لایحه دفاعیه امروز ساعت ۱۴ است.',
    timestampShamsi: NOW_TS,
  },
  {
    id: 'omsg-card-1',
    conversationId: 'conv-exec',
    senderId: 'usr-saeed',
    senderName: 'سعید نقدی',
    senderRoleLabel: 'وکیل پایه یک دادگستری (مدیر دفتر)',
    messageType: 'EVENT_CARD',
    content: 'رویداد تقویم: آخرین مهلت تقدیم لایحه دفاعیه شعبه ۴ بازپرسی',
    timestampShamsi: NOW_TS,
    linkedEventId: 'cal-1',
  },
  {
    id: 'omsg-ex-2',
    conversationId: 'conv-exec',
    senderId: 'usr-nima',
    senderName: 'دکتر نیما شجاعی',
    senderRoleLabel: 'کارشناس ارشد حقوقی',
    messageType: 'TEXT',
    content:
      'فردا صبح تماس با کارشناس رسمی برای پیگیری پرونده مهناز کریمی فراموش نشود، ضمناً پیش‌نویس لایحه اصلاح‌شده را در بخش اسناد بارگذاری کردم.',
    timestampShamsi: NOW_TS,
    attachments: [
      {
        id: 'att-1',
        name: 'لایه-تکمیلی-بازپرسی-14030903.pdf',
        sizeKb: 486,
        mimeType: 'application/pdf',
      },
    ],
  },
  {
    id: 'omsg-c1-1',
    conversationId: 'conv-case-1',
    senderId: 'usr-nima',
    senderName: 'دکتر نیما شجاعی',
    senderRoleLabel: 'کارشناس ارشد حقوقی',
    messageType: 'TEXT',
    content:
      'پاسخ استعلام ثبتی پلاک ۲۴۵۱/۸۸ آماده شده و باید همراه با لایحه تکمیلی به شعبه ۱۲ تقدیم شود.',
    timestampShamsi: NOW_TS,
  },
  {
    id: 'omsg-card-2',
    conversationId: 'conv-case-1',
    senderId: 'usr-saeed',
    senderName: 'سعید نقدی',
    senderRoleLabel: 'وکیل پایه یک دادگستری (مدیر دفتر)',
    messageType: 'EVENT_CARD',
    content: 'رویداد تقویم: جلسه رسیدگی پرونده الزام به تنظیم سند مجتمع ونک',
    timestampShamsi: NOW_TS,
    linkedEventId: 'cal-3',
  },
  {
    id: 'omsg-dm-s1',
    conversationId: 'conv-dm-sara',
    senderId: 'usr-sara',
    senderName: 'سارا محمودی',
    senderRoleLabel: 'مدیر اجرایی و منشی دفتر',
    messageType: 'TEXT',
    content:
      'موکل جدید از سامانه عدل‌ایران درخواست وقت مشاوره برای پس‌فردا ساعت ۱۷ ثبت کرده است. آیا در تقویم قرار دهم؟',
    timestampShamsi: NOW_TS,
  },
];

export const SAMPLE_ADLIRAN_TEST_BATCH: AdliranImportContractPayload[] = [
  {
    contractNumber: '14051104',
    clientFullName: 'فرهاد حسینی',
    nationalId: '0084521963',
    clientType: 'NATURAL',
    phone: '09124458912',
    address: 'تهران، سعادت‌آباد، بلوار دریا، پلاک ۳۴',
    caseTitle: 'مطالبه اجور معوقه و تخلیه عین مستأجره',
    courtBranch: 'شعبه ۱۸ دادگاه عمومی حقوقی تهران',
    opposingParty: 'علی اکبری',
    domain: 'REAL_ESTATE',
    notice: {
      noticeNumber: 'NOT-1405-9104',
      title: 'ابلاغ وقت رسیدگی پرونده تخلیه سعادت‌آباد',
      shamsiDate: addDaysFromTodayKey(2),
      timeLabel: '10:30',
      location: 'شعبه ۱۸ دادگاه عمومی حقوقی تهران',
      notes: 'دریافت‌شده از سشن امن عدل ایران در تست داخلی.',
    },
  },
  {
    contractNumber: '14051118',
    clientFullName: 'شرکت فناوری داده‌پردازان البرز',
    nationalId: '14009876542',
    clientType: 'LEGAL',
    phone: '02122459800',
    address: 'تهران، پارک فناوری پردیس، ساختمان ۲',
    caseTitle: 'مطالبه وجه قرارداد توسعه نرم‌افزار و خسارت تأخیر',
    courtBranch: 'شعبه ۲ مجتمع قضایی شهید بهشتی',
    opposingParty: 'شرکت بازرگانی سپهر',
    domain: 'COMMERCIAL',
    notice: {
      noticeNumber: 'NOT-1405-9120',
      title: 'ابلاغ اخطار رفع نقص هزینه دادرسی داده‌پردازان البرز',
      shamsiDate: addDaysFromTodayKey(4),
      timeLabel: '09:00',
      location: 'شعبه ۲ مجتمع قضایی شهید بهشتی',
      notes: 'مهلت رفع نقص بر اساس ابلاغیه الکترونیک.',
    },
  },
  {
    contractNumber: '14030754',
    clientFullName: 'محمد رضایی',
    nationalId: '0078451239',
    clientType: 'NATURAL',
    phone: '09123487612',
    address: 'تهران، میدان ونک، خیابان ملاصدرا، پلاک ۴۲',
    caseTitle: 'الزام به تنظیم سند رسمی مجتمع ونک',
    courtBranch: 'شعبه ۱۲ دادگاه عمومی حقوقی',
    opposingParty: 'مسعود جلالی',
    domain: 'REAL_ESTATE',
  },
];

