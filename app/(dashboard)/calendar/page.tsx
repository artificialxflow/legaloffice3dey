'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GlobeLock,
  List,
  MapPin,
  MessageSquare,
  Plus,
  XCircle,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { CalendarEventModal } from '@/src/components/CalendarEventModal';
import { CalendarEvent, CalendarEventSource } from '@/src/types/legal';
import {
  CALENDAR_EVENT_LABELS,
  CALENDAR_EVENT_SOURCE_LABELS,
  CALENDAR_PRIORITY_LABELS,
  CALENDAR_STATUS_LABELS,
  REMINDER_CHANNEL_LABELS,
  formatOffsetLabel,
  toPersianDigits,
} from '@/src/lib/format';
import {
  PERSIAN_MONTH_NAMES,
  PERSIAN_WEEKDAYS,
  addDaysToJalali,
  diffDaysJalali,
  formatShamsiKey,
  formatShamsiReadable,
  formatShamsiWithWeekday,
  getShamsiMonthGrid,
  getShamsiWeekStart,
  getTodayJalali,
  shiftShamsiMonth,
} from '@/src/lib/jalali';

const WEEK_HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

function CalendarWorkspace() {
  const searchParams = useSearchParams();
  const focusEventId = searchParams.get('eventId');

  const { calendarEvents, setCalendarEventStatus } = useLegalOffice();

  const today = useMemo(() => getTodayJalali(), []);
  const todayKey = useMemo(() => formatShamsiKey(today), [today]);

  const [viewMode, setViewMode] = useState<'MONTH' | 'WEEK' | 'LIST'>('MONTH');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | CalendarEventSource>('ALL');
  const [displayYear, setDisplayYear] = useState(today.jy);
  const [displayMonth, setDisplayMonth] = useState(today.jm);
  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayKey);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(() =>
    focusEventId ? calendarEvents.find((e) => e.id === focusEventId) ?? null : null
  );
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(todayKey);

  // If user navigated from chat card (?eventId=...), highlight it nicely
  const highlightedEvent = useMemo(
    () => (focusEventId ? calendarEvents.find((e) => e.id === focusEventId) : undefined),
    [calendarEvents, focusEventId]
  );

  const filteredEvents = useMemo(() => {
    return calendarEvents
      .filter((ev) => (sourceFilter === 'ALL' ? true : ev.source === sourceFilter))
      .sort((a, b) => {
        if (a.shamsiDate !== b.shamsiDate) return a.shamsiDate.localeCompare(b.shamsiDate);
        return a.timeLabel.localeCompare(b.timeLabel);
      });
  }, [calendarEvents, sourceFilter]);

  const stats = useMemo(() => {
    const active = calendarEvents.filter((e) => e.status !== 'CANCELLED');
    const manualCount = active.filter((e) => e.source === 'MANUAL').length;
    const noticeCount = active.filter((e) => e.source === 'NOTICE_SYSTEM').length;
    const todayCount = active.filter((e) => diffDaysJalali(todayKey, e.shamsiDate) === 0).length;
    const tomorrowCount = active.filter((e) => diffDaysJalali(todayKey, e.shamsiDate) === 1).length;
    const next7Count = active.filter((e) => {
      const d = diffDaysJalali(todayKey, e.shamsiDate);
      return d >= 0 && d <= 7;
    }).length;
    return {
      total: active.length,
      manualCount,
      noticeCount,
      todayCount,
      tomorrowCount,
      next7Count,
    };
  }, [calendarEvents, todayKey]);

  const upcomingEvents = useMemo(
    () =>
      filteredEvents
        .filter((e) => e.status === 'SCHEDULED' && diffDaysJalali(todayKey, e.shamsiDate) >= 0)
        .slice(0, 6),
    [filteredEvents, todayKey]
  );

  const monthCells = useMemo(
    () => getShamsiMonthGrid(displayYear, displayMonth),
    [displayMonth, displayYear]
  );

  const weekDays = useMemo(() => {
    const anchor =
      calendarEvents.find((e) => e.shamsiDate === selectedDayKey)
        ? {
            jy: Number(selectedDayKey.slice(0, 4)),
            jm: Number(selectedDayKey.slice(5, 7)),
            jd: Number(selectedDayKey.slice(8, 10)),
          }
        : today;
    const start = getShamsiWeekStart(anchor);
    return Array.from({ length: 7 }, (_, i) => addDaysToJalali(start, i));
  }, [calendarEvents, selectedDayKey, today]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of filteredEvents) {
      const list = map.get(ev.shamsiDate) ?? [];
      list.push(ev);
      map.set(ev.shamsiDate, list);
    }
    return map;
  }, [filteredEvents]);

  function openNewEvent(dateKey?: string) {
    setEditingEvent(null);
    setModalDefaultDate(dateKey || selectedDayKey || todayKey);
    setModalOpen(true);
  }

  function openEditEvent(ev: CalendarEvent) {
    setEditingEvent(ev);
    setModalDefaultDate(ev.shamsiDate);
    setModalOpen(true);
  }

  function handlePrevMonth() {
    const next = shiftShamsiMonth(displayYear, displayMonth, -1);
    setDisplayYear(next.jy);
    setDisplayMonth(next.jm);
  }

  function handleNextMonth() {
    const next = shiftShamsiMonth(displayYear, displayMonth, 1);
    setDisplayYear(next.jy);
    setDisplayMonth(next.jm);
  }

  function handleGoToday() {
    setDisplayYear(today.jy);
    setDisplayMonth(today.jm);
    setSelectedDayKey(todayKey);
  }

  function getEventDotColor(ev: CalendarEvent) {
    if (ev.status === 'CANCELLED') return 'bg-slate-400';
    if (ev.status === 'DONE') return 'bg-emerald-600';
    if (ev.source === 'NOTICE_SYSTEM') return 'bg-amber-600';
    if (ev.priorityLevel === 'URGENT') return 'bg-red-600';
    return 'bg-[#1E40AF]';
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            اقدامات / تقویم شمسی
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 persian-nums">
            امروز {formatShamsiWithWeekday(todayKey)} · برنامه‌ریزی جلسات، مهلت‌های قانونی، یادآوری‌ها و اتصال دوطرفه با گفتگوها
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/integrations/adliran"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0F294A] hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors whitespace-nowrap"
          >
            <GlobeLock className="h-4 w-4 text-[#1E40AF]" />
            <span>ورود از عدل ایران</span>
          </Link>
          <button
            type="button"
            onClick={() => openNewEvent(selectedDayKey)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4 text-[#F6DC7A]" />
            <span>افزودن اقدام جدید</span>
          </button>
        </div>
      </div>

      {/* Linked event spotlight when arriving from Chat */}
      {highlightedEvent && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-blue-200 bg-[#EEF5FF] px-5 py-3.5 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-[#0F294A]">
              رویداد انتخاب‌شده از گفتگو: {highlightedEvent.title}
            </div>
            <div className="text-slate-600 persian-nums">
              {formatShamsiWithWeekday(highlightedEvent.shamsiDate)} · ساعت {highlightedEvent.timeLabel} · وضعیت: {CALENDAR_STATUS_LABELS[highlightedEvent.status]}
            </div>
          </div>
          <button
            type="button"
            onClick={() => openEditEvent(highlightedEvent)}
            className="rounded-xl bg-[#1E40AF] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F294A] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            مشاهده و ویرایش
          </button>
        </div>
      )}

      {/* Main Split: Right/Start Summary Sidebar + Main Calendar Surface */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* Summary Card + Upcoming Actions Column */}
        <div className="xl:col-span-4 space-y-5 order-2 xl:order-2">
          {/* Judicial Navy-Blue Gradient Summary Card */}
          <div className="rounded-2xl bg-gradient-to-bl from-[#0F294A] via-[#163660] to-[#1E40AF] p-5 text-white shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-blue-100/85">کل اقدامات فعال</div>
                <div className="persian-nums mt-1 text-4xl font-bold text-white">
                  {toPersianDigits(stats.total)}
                </div>
              </div>

              <div className="space-y-2 text-xs min-w-[140px]">
                <div className="flex items-center justify-between gap-3 rounded-lg bg-white/10 px-3 py-1.5">
                  <span className="text-blue-100">دستی</span>
                  <span className="persian-nums font-bold text-white">
                    {toPersianDigits(stats.manualCount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg bg-white/10 px-3 py-1.5">
                  <span className="text-[#F6DC7A]">از سامانه ابلاغ</span>
                  <span className="persian-nums font-bold text-[#F6DC7A]">
                    {toPersianDigits(stats.noticeCount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 pt-4 border-t border-white/15">
              <div className="rounded-xl bg-white/10 px-2 py-2.5 text-center">
                <div className="persian-nums text-lg font-bold">
                  {toPersianDigits(stats.todayCount)}
                </div>
                <div className="mt-0.5 text-[11px] text-blue-100">امروز</div>
              </div>
              <div className="rounded-xl bg-white/10 px-2 py-2.5 text-center">
                <div className="persian-nums text-lg font-bold">
                  {toPersianDigits(stats.tomorrowCount)}
                </div>
                <div className="mt-0.5 text-[11px] text-blue-100">فردا</div>
              </div>
              <div className="rounded-xl bg-white/10 px-2 py-2.5 text-center">
                <div className="persian-nums text-lg font-bold">
                  {toPersianDigits(stats.next7Count)}
                </div>
                <div className="mt-0.5 text-[11px] text-blue-100">۷ روز آینده</div>
              </div>
            </div>
          </div>

          {/* Upcoming Actions Panel */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F294A]">
                <Clock className="h-4 w-4 text-[#1E40AF]" />
                <span>اقدامات پیش رو</span>
              </h2>
              <span className="persian-nums text-xs text-slate-500">
                {toPersianDigits(upcomingEvents.length)} مورد
              </span>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1E40AF]">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    اقدامی برای یک ماه آینده ثبت نشده است
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    روی یکی از روزهای تقویم کلیک کنید یا اقدام جدیدی بسازید.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openNewEvent(todayKey)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-bold text-white hover:bg-[#163660] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5 text-[#F6DC7A]" />
                  <span>افزودن اقدام</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => openEditEvent(ev)}
                    className="w-full rounded-xl border border-slate-200/70 bg-[#F8FAFC] p-3 text-start hover:border-[#1E40AF]/40 hover:bg-white transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] persian-nums">
                      <span
                        className={`font-bold ${
                          ev.source === 'NOTICE_SYSTEM' ? 'text-amber-700' : 'text-[#1E40AF]'
                        }`}
                      >
                        {CALENDAR_EVENT_SOURCE_LABELS[ev.source]}
                      </span>
                      <span className="text-slate-500">
                        {formatShamsiReadable(ev.shamsiDate)} · {ev.timeLabel}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#0F294A] leading-snug">
                      {ev.title}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 persian-nums">
                      <span>{CALENDAR_EVENT_LABELS[ev.eventType]}</span>
                      <span>·</span>
                      <span>اهمیت {CALENDAR_PRIORITY_LABELS[ev.priorityLevel]}</span>
                      {ev.linkedCardMessageId && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-[#1E40AF] font-medium">
                            <MessageSquare className="h-3 w-3" />
                            متصل به گفتگو
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Calendar Panel */}
        <div className="xl:col-span-8 rounded-2xl border border-slate-200/80 bg-white overflow-hidden order-1 xl:order-1">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                aria-label="ماه قبل"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="min-w-[120px] text-center text-sm font-bold text-[#0F294A] persian-nums">
                {PERSIAN_MONTH_NAMES[displayMonth - 1]} {toPersianDigits(displayYear)}
              </div>
              <button
                type="button"
                onClick={handleNextMonth}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                aria-label="ماه بعد"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleGoToday}
                className="ms-1 inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs font-bold text-[#0F294A] hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <CalendarDays className="h-3.5 w-3.5 text-[#1E40AF]" />
                <span>امروز</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* View Mode Switcher */}
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { key: 'MONTH', label: 'ماهانه' },
                    { key: 'WEEK', label: 'هفتگی' },
                    { key: 'LIST', label: 'فهرست' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => setViewMode(mode.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                      viewMode === mode.key
                        ? 'bg-white text-[#0F294A] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Source Filter */}
              <select
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as 'ALL' | CalendarEventSource)
                }
                aria-label="فیلتر منبع اقدام"
                className="h-9 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs font-medium text-slate-700 focus:border-[#1E40AF] focus:outline-none"
              >
                <option value="ALL">همه منابع</option>
                <option value="MANUAL">فقط ثبت دستی</option>
                <option value="NOTICE_SYSTEM">فقط سامانه ابلاغ</option>
              </select>
            </div>
          </div>

          {/* MONTH VIEW */}
          {viewMode === 'MONTH' && (
            <div className="p-4">
              {/* Weekday Headers (Saturday -> Friday) */}
              <div className="grid grid-cols-7 gap-2 mb-2">
                {PERSIAN_WEEKDAYS.map((dayName, idx) => (
                  <div
                    key={dayName}
                    className={`py-1.5 text-center text-xs font-bold ${
                      idx === 6 ? 'text-red-600' : 'text-slate-500'
                    }`}
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {monthCells.map((cell, idx) => {
                  if (!cell) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="min-h-[88px] rounded-xl bg-slate-50/50"
                      />
                    );
                  }
                  const key = formatShamsiKey(cell);
                  const isToday = key === todayKey;
                  const isSelected = key === selectedDayKey;
                  const isFriday = idx % 7 === 6;
                  const dayEvents = eventsByDate.get(key) ?? [];

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDayKey(key)}
                      onDoubleClick={() => openNewEvent(key)}
                      className={`group flex min-h-[88px] flex-col rounded-xl border p-2 text-start transition-all ${
                        isSelected
                          ? 'border-[#1E40AF] bg-[#EEF5FF]/70 ring-1 ring-[#1E40AF]/25'
                          : isFriday
                          ? 'border-red-100 bg-red-50/40 hover:border-red-200'
                          : 'border-slate-200/75 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`persian-nums inline-flex h-6 min-w-[24px] items-center justify-center rounded-lg px-1 text-xs font-bold ${
                            isToday
                              ? 'bg-[#0F294A] text-white'
                              : isFriday
                              ? 'text-red-600'
                              : 'text-slate-700'
                          }`}
                        >
                          {toPersianDigits(cell.jd)}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="persian-nums text-[10px] font-bold text-slate-500">
                            {toPersianDigits(dayEvents.length)}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 w-full space-y-1">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditEvent(ev);
                            }}
                            className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-opacity hover:opacity-85 ${
                              ev.status === 'CANCELLED'
                                ? 'bg-slate-100 text-slate-400 line-through'
                                : ev.source === 'NOTICE_SYSTEM'
                                ? 'bg-amber-100/90 text-amber-950'
                                : 'bg-blue-100/80 text-[#0F294A]'
                            }`}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="persian-nums text-[10px] font-bold text-[#1E40AF] px-1">
                            +{toPersianDigits(dayEvents.length - 2)} اقدام دیگر
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Day Detail Bar */}
              <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#0F294A] persian-nums">
                    اقدامات روز {formatShamsiWithWeekday(selectedDayKey)}
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewEvent(selectedDayKey)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#F6DC7A]" />
                    <span>ثبت اقدام در این روز</span>
                  </button>
                </div>

                {(eventsByDate.get(selectedDayKey) ?? []).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    هیچ اقدامی برای این تاریخ ثبت نشده است.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(eventsByDate.get(selectedDayKey) ?? []).map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openEditEvent(ev)}
                            className="text-start text-xs font-bold text-[#0F294A] hover:text-[#1E40AF] leading-snug"
                          >
                            {ev.title}
                          </button>
                          <span
                            className={`text-[10px] font-bold shrink-0 ${
                              ev.status === 'DONE'
                                ? 'text-emerald-700'
                                : ev.status === 'CANCELLED'
                                ? 'text-slate-500'
                                : 'text-[#1E40AF]'
                            }`}
                          >
                            {CALENDAR_STATUS_LABELS[ev.status]}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 persian-nums flex flex-wrap items-center gap-x-2">
                          <span>ساعت {ev.timeLabel}</span>
                          <span>·</span>
                          <span>{CALENDAR_EVENT_SOURCE_LABELS[ev.source]}</span>
                          {ev.caseNumber && (
                            <>
                              <span>·</span>
                              <span>پرونده {ev.caseNumber}</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          {ev.status !== 'DONE' && (
                            <button
                              type="button"
                              onClick={() => setCalendarEventStatus(ev.id, 'DONE')}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>انجام شد</span>
                            </button>
                          )}
                          {ev.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              onClick={() => setCalendarEventStatus(ev.id, 'CANCELLED')}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 hover:underline"
                            >
                              <XCircle className="h-3 w-3" />
                              <span>لغو</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className="mt-3 flex flex-wrap items-center gap-4 px-1 text-[11px] text-slate-500">
                <span className="font-bold text-slate-700">راهنمای رنگ‌ها:</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1E40AF]" />
                  ثبت دستی
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
                  از سامانه ابلاغ
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                  انجام‌شده
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                  روز جمعه / فوری
                </span>
              </div>
            </div>
          )}

          {/* WEEK VIEW */}
          {viewMode === 'WEEK' && (
            <div className="overflow-x-auto p-4">
              <div className="min-w-[720px]">
                <div className="grid grid-cols-8 gap-1.5 mb-2">
                  <div className="py-2 text-center text-[11px] font-bold text-slate-400">
                    ساعت
                  </div>
                  {weekDays.map((wd, idx) => {
                    const key = formatShamsiKey(wd);
                    const isToday = key === todayKey;
                    const isFriday = idx === 6;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedDayKey(key)}
                        className={`rounded-xl py-2 px-1 text-center transition-colors ${
                          isToday
                            ? 'bg-[#0F294A] text-white'
                            : isFriday
                            ? 'bg-red-50 text-red-700'
                            : 'bg-[#F8FAFC] text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-[11px] font-bold">{PERSIAN_WEEKDAYS[idx]}</div>
                        <div className="persian-nums mt-0.5 text-xs font-bold">
                          {toPersianDigits(wd.jd)} {PERSIAN_MONTH_NAMES[wd.jm - 1]}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                  {WEEK_HOURS.map((hour) => {
                    const hourPrefix = hour.slice(0, 2);
                    return (
                      <div key={hour} className="grid grid-cols-8 min-h-[52px]">
                        <div className="persian-nums flex items-center justify-center bg-[#F8FAFC] text-[11px] font-medium text-slate-500 border-e border-slate-100">
                          {toPersianDigits(hour)}
                        </div>
                        {weekDays.map((wd, idx) => {
                          const key = formatShamsiKey(wd);
                          const isFriday = idx === 6;
                          const matched = (eventsByDate.get(key) ?? []).filter((ev) => {
                            const normalizedTime = ev.timeLabel.replace(/[۰-۹]/g, (d) =>
                              String(d.charCodeAt(0) - 1776)
                            );
                            return normalizedTime.slice(0, 2) === hourPrefix;
                          });

                          return (
                            <div
                              key={`${key}-${hour}`}
                              className={`p-1 border-e border-slate-100 last:border-e-0 ${
                                isFriday ? 'bg-red-50/25' : 'bg-white'
                              }`}
                            >
                              {matched.map((ev) => (
                                <button
                                  key={ev.id}
                                  type="button"
                                  onClick={() => openEditEvent(ev)}
                                  className={`w-full rounded-lg px-1.5 py-1 text-start text-[10px] font-bold leading-tight mb-1 ${
                                    ev.source === 'NOTICE_SYSTEM'
                                      ? 'bg-amber-100 text-amber-950'
                                      : 'bg-[#EEF5FF] text-[#0F294A]'
                                  }`}
                                >
                                  <div className="truncate">{ev.title}</div>
                                </button>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* LIST VIEW */}
          {viewMode === 'LIST' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0F294A]">
                  <List className="h-4 w-4 text-[#1E40AF]" />
                  فهرست کامل اقدامات ({toPersianDigits(filteredEvents.length)} مورد)
                </span>
              </div>

              {filteredEvents.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  اقدامی مطابق با فیلتر انتخاب‌شده یافت نشد.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden">
                  {filteredEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] persian-nums">
                          <span className={`h-2 w-2 rounded-full ${getEventDotColor(ev)}`} />
                          <span className="font-bold text-[#0F294A]">
                            {CALENDAR_EVENT_LABELS[ev.eventType]}
                          </span>
                          <span>·</span>
                          <span
                            className={`font-bold ${
                              ev.source === 'NOTICE_SYSTEM' ? 'text-amber-700' : 'text-[#1E40AF]'
                            }`}
                          >
                            {CALENDAR_EVENT_SOURCE_LABELS[ev.source]}
                          </span>
                          <span>·</span>
                          <span className="text-slate-600">
                            {CALENDAR_STATUS_LABELS[ev.status]}
                          </span>
                          {ev.caseNumber && (
                            <>
                              <span>·</span>
                              <span className="text-slate-500">پرونده {ev.caseNumber}</span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditEvent(ev)}
                          className={`text-start text-sm font-bold leading-snug hover:text-[#1E40AF] ${
                            ev.status === 'CANCELLED'
                              ? 'line-through text-slate-400'
                              : 'text-[#0F294A]'
                          }`}
                        >
                          {ev.title}
                        </button>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 persian-nums">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                            {formatShamsiWithWeekday(ev.shamsiDate)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            ساعت {ev.timeLabel}
                          </span>
                          {ev.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {ev.location}
                            </span>
                          )}
                        </div>

                        {ev.reminders.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                            <Bell className="h-3 w-3 text-[#D4AF37]" />
                            {ev.reminders.map((r) => (
                              <span key={r.id}>
                                {REMINDER_CHANNEL_LABELS[r.channel]} ({formatOffsetLabel(r.offsetMinutes)})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {ev.linkedConversationId && (
                          <Link
                            href={`/chat?conversationId=${ev.linkedConversationId}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-[#EEF5FF] px-2.5 py-1.5 text-[11px] font-bold text-[#1E40AF] hover:bg-blue-100/80 whitespace-nowrap"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>گفتگو</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditEvent(ev)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:border-[#1E40AF] hover:text-[#1E40AF] whitespace-nowrap"
                        >
                          ویرایش
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal (key forces clean initial state per event) */}
      {modalOpen && (
        <CalendarEventModal
          key={editingEvent ? `edit-${editingEvent.id}` : `new-${modalDefaultDate}`}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          editingEvent={editingEvent}
          defaultDateKey={modalDefaultDate}
        />
      )}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          در حال بارگذاری تقویم شمسی...
        </div>
      }
    >
      <CalendarWorkspace />
    </Suspense>
  );
}
