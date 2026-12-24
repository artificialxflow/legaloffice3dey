'use client';

import React, { useState } from 'react';
import {
  Bell,
  CalendarDays,
  Clock,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useLegalOffice, ReminderInput } from '@/src/context/LegalOfficeContext';
import {
  CalendarEvent,
  CalendarEventPriority,
  CalendarEventSource,
  CalendarEventStatus,
  CalendarEventType,
  ReminderChannel,
} from '@/src/types/legal';
import {
  CALENDAR_EVENT_LABELS,
  CALENDAR_PRIORITY_LABELS,
  CALENDAR_STATUS_LABELS,
  CONVERSATION_TYPE_LABELS,
  REMINDER_CHANNEL_LABELS,
  REMINDER_OFFSET_OPTIONS,
  toPersianDigits,
} from '@/src/lib/format';
import {
  addDaysFromTodayKey,
  formatShamsiWithWeekday,
  normalizeShamsiKey,
} from '@/src/lib/jalali';

export interface CalendarEventModalProps {
  open: boolean;
  onClose: () => void;
  editingEvent?: CalendarEvent | null;
  defaultDateKey?: string;
  defaultTitle?: string;
  defaultNotes?: string;
  defaultCaseId?: string;
  defaultConversationId?: string;
  sourceMessageId?: string;
  onSaved?: (event: CalendarEvent) => void;
}

const ACTION_TYPES: CalendarEventType[] = [
  'HEARING',
  'FOLLOW_UP',
  'CLIENT_CALL',
  'DEFECT_FIX',
  'CLIENT_MEETING',
  'APPEAL_DEADLINE',
  'EXPERT_CALL',
  'GENERAL',
];

const PRIORITY_LEVELS: CalendarEventPriority[] = [
  'URGENT',
  'IMPORTANT',
  'NORMAL',
  'LOW',
];

const CHANNELS: ReminderChannel[] = ['IN_APP', 'SMS', 'TELEGRAM', 'BALE'];

export function CalendarEventModal({
  open,
  onClose,
  editingEvent,
  defaultDateKey,
  defaultTitle = '',
  defaultNotes = '',
  defaultCaseId,
  defaultConversationId,
  sourceMessageId,
  onSaved,
}: CalendarEventModalProps) {
  const {
    cases,
    clients,
    chatConversations,
    createCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
  } = useLegalOffice();

  const initialCaseId = editingEvent?.caseId ?? defaultCaseId ?? '';
  const initialLinkMode: 'CASE' | 'CLIENT' =
    editingEvent && !editingEvent.caseId && editingEvent.clientId ? 'CLIENT' : 'CASE';

  const [title, setTitle] = useState(editingEvent?.title ?? defaultTitle);
  const [eventType, setEventType] = useState<CalendarEventType>(
    editingEvent?.eventType ?? 'FOLLOW_UP'
  );
  const [source, setSource] = useState<CalendarEventSource>(
    editingEvent?.source ?? 'MANUAL'
  );
  const [linkMode, setLinkMode] = useState<'CASE' | 'CLIENT'>(initialLinkMode);
  const [caseId, setCaseId] = useState(initialCaseId || cases[0]?.id || '');
  const [clientId, setClientId] = useState(
    editingEvent?.clientId ?? clients[0]?.id ?? ''
  );
  const [shamsiDate, setShamsiDate] = useState(
    editingEvent?.shamsiDate ?? defaultDateKey ?? addDaysFromTodayKey(0)
  );
  const [timeLabel, setTimeLabel] = useState(
    editingEvent?.timeLabel ? editingEvent.timeLabel.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776)) : '10:00'
  );
  const [location, setLocation] = useState(editingEvent?.location ?? '');
  const [priorityLevel, setPriorityLevel] = useState<CalendarEventPriority>(
    editingEvent?.priorityLevel ?? 'IMPORTANT'
  );
  const [status, setStatus] = useState<CalendarEventStatus>(
    editingEvent?.status ?? 'SCHEDULED'
  );
  const [notes, setNotes] = useState(editingEvent?.notes ?? defaultNotes);
  const [reminders, setReminders] = useState<ReminderInput[]>(
    editingEvent?.reminders.map((r) => ({
      offsetMinutes: r.offsetMinutes,
      channel: r.channel,
    })) ?? [{ offsetMinutes: 60, channel: 'IN_APP' }]
  );
  const [linkedConversationId, setLinkedConversationId] = useState(
    editingEvent?.linkedConversationId ?? defaultConversationId ?? ''
  );
  const [formError, setFormError] = useState('');

  if (!open) return null;

  function applyQuickDate(offsetDays: number) {
    setShamsiDate(addDaysFromTodayKey(offsetDays));
  }

  function addReminderRow() {
    setReminders((prev) => [...prev, { offsetMinutes: 1440, channel: 'SMS' }]);
  }

  function updateReminderRow(index: number, patch: Partial<ReminderInput>) {
    setReminders((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );
  }

  function removeReminderRow(index: number) {
    setReminders((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('وارد کردن عنوان اقدام الزامی است.');
      return;
    }
    const normalized = normalizeShamsiKey(shamsiDate);
    if (!/^\d{4}\/\d{2}\/\d{2}$/.test(normalized)) {
      setFormError('لطفاً تاریخ شمسی را با فرمت صحیح (مثلاً ۱۴۰۵/۱۰/۰۳) وارد کنید.');
      return;
    }

    const payloadCaseId = linkMode === 'CASE' ? caseId || undefined : undefined;
    const payloadClientId =
      linkMode === 'CLIENT'
        ? clientId || undefined
        : cases.find((c) => c.id === payloadCaseId)?.clientId;

    if (editingEvent) {
      updateCalendarEvent(editingEvent.id, {
        title,
        eventType,
        source,
        caseId: payloadCaseId,
        clientId: payloadClientId,
        shamsiDate: normalized,
        timeLabel,
        location: location || 'دفتر وکالت سعید نقدی',
        priorityLevel,
        status,
        notes,
        reminders,
        linkedConversationId: linkedConversationId || undefined,
      });
      onClose();
      return;
    }

    const created = createCalendarEvent({
      title,
      eventType,
      source,
      caseId: payloadCaseId,
      clientId: payloadClientId,
      shamsiDate: normalized,
      timeLabel,
      location: location || 'دفتر وکالت سعید نقدی',
      priorityLevel,
      notes,
      reminders,
      sourceMessageId,
      linkedConversationId: linkedConversationId || undefined,
    });
    onSaved?.(created);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto zero-shift-scroll rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2
              id="calendar-modal-title"
              className="text-base font-bold text-[#0F294A]"
            >
              {editingEvent ? 'ویرایش اقدام در تقویم' : 'ثبت اقدام جدید در تقویم'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 persian-nums">
              {formatShamsiWithWeekday(shamsiDate)} · به وقت تهران
              {sourceMessageId ? ' · متصل به پیام انتخاب‌شده در گفتگو' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="بستن"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {formError}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              عنوان اقدام *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setFormError('');
              }}
              placeholder="مثلاً: پیگیری پاسخ استعلام ثبتی یا تماس با موکل"
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-slate-900 focus:border-[#1E40AF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15"
            />
          </div>

          {/* Type + Priority */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                نوع اقدام
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as CalendarEventType)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
              >
                {ACTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {CALENDAR_EVENT_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                درجه اهمیت
              </label>
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
                {PRIORITY_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPriorityLevel(lvl)}
                    className={`rounded-lg py-1.5 text-[11px] font-bold transition-all whitespace-nowrap ${
                      priorityLevel === lvl
                        ? lvl === 'URGENT'
                          ? 'bg-red-600 text-white'
                          : lvl === 'IMPORTANT'
                          ? 'bg-amber-600 text-white'
                          : lvl === 'NORMAL'
                          ? 'bg-[#0F294A] text-white'
                          : 'bg-slate-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {CALENDAR_PRIORITY_LABELS[lvl]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Linked Entity: Case or Client only */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">مرتبط با:</span>
              <div className="flex items-center gap-1 rounded-lg bg-white border border-slate-200 p-0.5">
                <button
                  type="button"
                  onClick={() => setLinkMode('CASE')}
                  className={`rounded-md px-3 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    linkMode === 'CASE'
                      ? 'bg-[#0F294A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  پرونده قضایی
                </button>
                <button
                  type="button"
                  onClick={() => setLinkMode('CLIENT')}
                  className={`rounded-md px-3 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    linkMode === 'CLIENT'
                      ? 'bg-[#0F294A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  فقط موکل
                </button>
              </div>
            </div>

            {linkMode === 'CASE' ? (
              <select
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:outline-none"
              >
                <option value="">بدون اتصال به پرونده خاص</option>
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.caseNumber} — {c.title}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:outline-none"
              >
                <option value="">انتخاب موکل...</option>
                {clients.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.fullName} — {cl.nationalId}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Shamsi Date & Time + Quick Picks */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-[#1E40AF]" />
                  <span>تاریخ شمسی *</span>
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={shamsiDate}
                  onChange={(e) => {
                    setShamsiDate(e.target.value);
                    setFormError('');
                  }}
                  placeholder="1405/10/03"
                  className="persian-nums h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-center text-slate-900 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#1E40AF]" />
                  <span>ساعت (به وقت تهران)</span>
                </label>
                <input
                  type="time"
                  value={timeLabel}
                  onChange={(e) => setTimeLabel(e.target.value)}
                  className="persian-nums h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-slate-900 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 me-1">انتخاب سریع:</span>
              {[
                { label: 'امروز', days: 0 },
                { label: 'فردا', days: 1 },
                { label: 'سه روز دیگر', days: 3 },
                { label: 'هفته بعد', days: 7 },
              ].map((q) => (
                <button
                  key={q.days}
                  type="button"
                  onClick={() => applyQuickDate(q.days)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors whitespace-nowrap"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* Location + Source / Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                مکان / مرجع رسیدگی
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="دفتر وکالت سعید نقدی یا شعبه دادگاه"
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-slate-900 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
              />
            </div>

            {editingEvent ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  وضعیت اقدام
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CalendarEventStatus)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                >
                  {(['SCHEDULED', 'DONE', 'CANCELLED'] as CalendarEventStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {CALENDAR_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  منبع ثبت
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as CalendarEventSource)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                >
                  <option value="MANUAL">ثبت دستی</option>
                  <option value="NOTICE_SYSTEM">از سامانه ابلاغ</option>
                </select>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              یادداشت تکمیلی
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="توضیحات، مدارک موردنیاز یا دستورالعمل پیگیری..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs leading-relaxed text-slate-900 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Multi-Channel Reminders */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
                <Bell className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>یادآوری‌های چندگانه ({toPersianDigits(reminders.length)})</span>
              </span>
              <button
                type="button"
                onClick={addReminderRow}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#1E40AF] hover:bg-blue-50 transition-colors whitespace-nowrap"
              >
                <Plus className="h-3 w-3" />
                <span>افزودن یادآوری</span>
              </button>
            </div>

            {reminders.length === 0 ? (
              <p className="text-[11px] text-slate-500">یادآوری فعالی تنظیم نشده است.</p>
            ) : (
              <div className="space-y-2">
                {reminders.map((rem, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={rem.offsetMinutes}
                      onChange={(e) =>
                        updateReminderRow(idx, { offsetMinutes: Number(e.target.value) })
                      }
                      className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:outline-none"
                    >
                      {REMINDER_OFFSET_OPTIONS.map((opt) => (
                        <option key={opt.minutes} value={opt.minutes}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={rem.channel}
                      onChange={(e) =>
                        updateReminderRow(idx, {
                          channel: e.target.value as ReminderChannel,
                        })
                      }
                      className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:outline-none"
                    >
                      {CHANNELS.map((ch) => (
                        <option key={ch} value={ch}>
                          {REMINDER_CHANNEL_LABELS[ch]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeReminderRow(idx)}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-200 hover:text-red-600 transition-colors"
                      aria-label="حذف یادآوری"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Link to Chat Conversation */}
          <div className="rounded-xl border border-blue-200/70 bg-[#EEF5FF] p-3.5 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
              <MessageSquare className="h-3.5 w-3.5 text-[#1E40AF]" />
              <span>اتصال به گفتگو و ارسال کارت رسمی رویداد</span>
            </label>
            <select
              value={linkedConversationId}
              onChange={(e) => setLinkedConversationId(e.target.value)}
              disabled={Boolean(editingEvent?.linkedCardMessageId)}
              className="h-10 w-full rounded-xl border border-blue-200 bg-white px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:outline-none disabled:opacity-70"
            >
              <option value="">ارسال نشود (فقط ثبت در تقویم)</option>
              {chatConversations.map((conv) => (
                <option key={conv.id} value={conv.id}>
                  {CONVERSATION_TYPE_LABELS[conv.type]} — {conv.title}
                </option>
              ))}
            </select>
            {editingEvent?.linkedCardMessageId && (
              <p className="text-[11px] text-slate-600">
                این رویداد به یک کارت فعال در گفتگو متصل است؛ هر ویرایش یا تغییر وضعیت به‌صورت خودکار روی کارت چت به‌روزرسانی می‌شود.
              </p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div>
              {editingEvent && (
                <button
                  type="button"
                  onClick={() => {
                    deleteCalendarEvent(editingEvent.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف اقدام</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F294A] px-5 py-2 text-xs font-bold text-white hover:bg-[#163660] transition-colors"
              >
                {editingEvent ? 'ذخیره تغییرات' : 'ثبت در تقویم'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
