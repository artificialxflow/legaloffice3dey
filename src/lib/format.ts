import {
  AdliranSpeedMode,
  AdliranSyncSource,
  ApprovalRiskLevel,
  ApprovalStatus,
  CalendarEventPriority,
  CalendarEventSource,
  CalendarEventStatus,
  CalendarEventType,
  CaseDomain,
  CaseStatus,
  ConversationType,
  DocumentCategory,
  ReminderChannel,
} from '@/src/types/legal';
import { getNowShamsiTehranTimestamp, toPersianDigitsLocal } from '@/src/lib/jalali';

export function toPersianDigits(input: string | number): string {
  return toPersianDigitsLocal(input);
}

export function formatRialToToman(amountRial?: number): string {
  if (!amountRial || amountRial <= 0) return 'غیرمالی / توافقی';
  const toman = Math.round(amountRial / 10);
  const formatted = toman.toLocaleString('en-US');
  return `${toPersianDigits(formatted)} تومان`;
}

export function getNowShamsiTimestamp(): string {
  return getNowShamsiTehranTimestamp();
}

export const CASE_DOMAIN_LABELS: Record<CaseDomain, string> = {
  CIVIL: 'حقوقی و قراردادها',
  REAL_ESTATE: 'ملکی و ثبتی',
  COMMERCIAL: 'تجاری و شرکت‌ها',
  CRIMINAL: 'کیفری و جزایی',
};

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  IN_PROGRESS: 'در حال رسیدگی',
  CLOSED: 'مختومه',
  ACTION_REQUIRED: 'در انتظار اقدام',
};

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  DEFENSE_BRIEF: 'لایحه دفاعیه',
  PETITION: 'دادخواست',
  CONTRACT: 'قرارداد',
  COURT_RULING: 'رأی دادگاه',
  JUDICIAL_NOTICE: 'ابلاغیه قضایی',
};

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  PENDING_LAWYER_APPROVAL: 'در انتظار تأیید وکیل',
  APPROVED: 'تأیید و اجراشده',
  REJECTED: 'رد و ارجاع به اصلاح',
};

export const RISK_LEVEL_LABELS: Record<ApprovalRiskLevel, string> = {
  HIGH: 'اثر حقوقی بالا',
  MEDIUM: 'اثر حقوقی متوسط',
  LOW: 'اقدام اداری کنترل‌شده',
};

export const CALENDAR_EVENT_LABELS: Record<CalendarEventType, string> = {
  HEARING: 'جلسه رسیدگی',
  FOLLOW_UP: 'پیگیری',
  CLIENT_CALL: 'تماس با موکل',
  DEFECT_FIX: 'رفع نقص',
  CLIENT_MEETING: 'جلسه با موکل',
  APPEAL_DEADLINE: 'موعد تجدید نظر',
  EXPERT_CALL: 'تماس با کارشناس',
  GENERAL: 'عمومی',
  DEADLINE: 'مهلت قانونی',
  FILING: 'ثبت اوراق قضایی',
};

export const CALENDAR_EVENT_SOURCE_LABELS: Record<CalendarEventSource, string> = {
  MANUAL: 'ثبت دستی',
  NOTICE_SYSTEM: 'از سامانه ابلاغ',
};

export const CALENDAR_PRIORITY_LABELS: Record<CalendarEventPriority, string> = {
  URGENT: 'فوری',
  IMPORTANT: 'مهم',
  NORMAL: 'عادی',
  LOW: 'کم‌اهمیت',
};

export const CALENDAR_STATUS_LABELS: Record<CalendarEventStatus, string> = {
  SCHEDULED: 'زمان‌بندی‌شده',
  DONE: 'انجام‌شده',
  CANCELLED: 'لغوشده',
};

export const REMINDER_CHANNEL_LABELS: Record<ReminderChannel, string> = {
  IN_APP: 'نوتیفیکیشن داخلی',
  SMS: 'پیامک',
  TELEGRAM: 'تلگرام',
  BALE: 'پیام‌رسان بله',
};

export const REMINDER_OFFSET_OPTIONS: Array<{ minutes: number; label: string }> = [
  { minutes: 15, label: '۱۵ دقیقه قبل' },
  { minutes: 60, label: '۱ ساعت قبل' },
  { minutes: 180, label: '۳ ساعت قبل' },
  { minutes: 1440, label: '۱ روز قبل' },
  { minutes: 2880, label: '۲ روز قبل' },
  { minutes: 10080, label: '۱ هفته قبل' },
];

export const CONVERSATION_TYPE_LABELS: Record<ConversationType, string> = {
  DIRECT: 'گفتگوی خصوصی',
  GROUP: 'گروه',
  CHANNEL: 'کانال',
};

export const ADLIRAN_SPEED_LABELS: Record<AdliranSpeedMode, string> = {
  SLOW: 'آهسته (حدود ۵ ثانیه تأخیر)',
  NORMAL: 'عادی (حدود ۳ ثانیه تأخیر)',
  FAST: 'سریع (۱ ثانیه با بازگشت خودکار در صورت کندی)',
};

export const ADLIRAN_SOURCE_LABELS: Record<AdliranSyncSource, string> = {
  EXTENSION: 'افزونه کروم (Manifest V3)',
  BOOKMARKLET: 'نشانک مرورگر (Bookmarklet)',
  TEST_SIMULATION: 'تست امن داخل پنل',
};

export function formatOffsetLabel(minutes: number): string {
  const exact = REMINDER_OFFSET_OPTIONS.find((o) => o.minutes === minutes);
  if (exact) return exact.label;
  if (minutes >= 1440) return `${toPersianDigits(Math.round(minutes / 1440))} روز قبل`;
  if (minutes >= 60) return `${toPersianDigits(Math.round(minutes / 60))} ساعت قبل`;
  return `${toPersianDigits(minutes)} دقیقه قبل`;
}

export function formatDurationPersian(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${toPersianDigits(String(m).padStart(2, '0'))}:${toPersianDigits(String(s).padStart(2, '0'))}`;
}
