'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpLeft,
  Bot,
  Briefcase,
  CheckSquare,
  Clock,
  FileText,
  Gavel,
  Scale,
  Send,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import {
  CASE_DOMAIN_LABELS,
  CASE_STATUS_LABELS,
  formatRialToToman,
  toPersianDigits,
} from '@/src/lib/format';

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, kpiStats, cases, clients, recentActivities, approvals } =
    useLegalOffice();
  const [botImgFailed, setBotImgFailed] = useState(false);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  const { inProgressPct, closedPct, actionRequiredPct, inProgress, closed, actionRequired } =
    kpiStats.caseBreakdown;

  // SVG Donut Chart Math (radius = 56, circumference ≈ 351.86)
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const seg1Len = (inProgressPct / 100) * circumference;
  const seg2Len = (closedPct / 100) * circumference;
  const seg3Len = (actionRequiredPct / 100) * circumference;

  const urgentCases = cases
    .filter((c) => c.status !== 'CLOSED')
    .slice(0, 4);

  const pendingTop = approvals.filter((a) => a.status === 'PENDING_LAWYER_APPROVAL').slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Page Title Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            داشبورد مدیریت دفتر وکالت
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            نمای یکپارچه پرونده‌ها، بایگانی OCR، مأموریت‌های دستیار هوشمند و کارتابل تأیید وکیل
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/approvals"
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100/80 transition-colors whitespace-nowrap"
          >
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            <span className="persian-nums">
              {toPersianDigits(kpiStats.pendingApprovalsCount)} تأییدیه در انتظار
            </span>
          </Link>
          <Link
            href="/cases"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap"
          >
            <Briefcase className="h-4 w-4 text-[#F6DC7A]" />
            <span>مدیریت پرونده‌ها</span>
          </Link>
        </div>
      </div>

      {/* 4 Pastel KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/cases"
          className="group rounded-2xl border border-blue-200/70 bg-[#EEF5FF] p-5 transition-all duration-200 hover:border-blue-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-600">پرونده‌های فعال</div>
              <div className="persian-nums mt-2 text-3xl font-bold text-[#0F294A]">
                {toPersianDigits(kpiStats.activeCasesCount)}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-[#1E40AF] shadow-xs">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span className="persian-nums font-medium text-emerald-700">۱۲٪+ نسبت به ماه قبل</span>
            <ArrowUpLeft className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </Link>

        <Link
          href="/clients"
          className="group rounded-2xl border border-emerald-200/70 bg-[#EAFBF2] p-5 transition-all duration-200 hover:border-emerald-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-600">موکلان ثبت‌شده</div>
              <div className="persian-nums mt-2 text-3xl font-bold text-[#0F294A]">
                {toPersianDigits(kpiStats.clientsCount)}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-emerald-700 shadow-xs">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span className="persian-nums font-medium text-emerald-700">۸٪+ رشد موکلان جدید</span>
            <ArrowUpLeft className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </Link>

        <Link
          href="/documents"
          className="group rounded-2xl border border-violet-200/70 bg-[#F4EEFF] p-5 transition-all duration-200 hover:border-violet-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-600">اسناد بارگذاری‌شده</div>
              <div className="persian-nums mt-2 text-3xl font-bold text-[#0F294A]">
                {toPersianDigits(kpiStats.documentsCount)}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-violet-700 shadow-xs">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span className="persian-nums font-medium text-violet-700">۲۰٪+ پردازش خودکار OCR</span>
            <ArrowUpLeft className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </Link>

        <Link
          href="/approvals"
          className="group rounded-2xl border border-amber-200/80 bg-[#FFF6E8] p-5 transition-all duration-200 hover:border-amber-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-600">مأموریت‌های در انتظار تأیید</div>
              <div className="persian-nums mt-2 text-3xl font-bold text-[#0F294A]">
                {toPersianDigits(kpiStats.pendingApprovalsCount)}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-amber-600 shadow-xs">
              <CheckSquare className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span className="font-medium text-amber-800">نیازمند بررسی و امضای وکیل</span>
            <ArrowUpLeft className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </Link>
      </section>

      {/* Main 3-Column Reference Dashboard Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        {/* Widget 1: Case Status Donut Chart */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#0F294A]">وضعیت پرونده‌ها</h2>
            <Link
              href="/cases"
              className="text-xs font-medium text-[#1E40AF] hover:underline"
            >
              فهرست کامل
            </Link>
          </div>

          <div className="my-5 flex flex-col items-center justify-center">
            <div className="relative h-44 w-44 flex items-center justify-center">
              <svg viewBox="0 0 144 144" className="h-44 w-44 -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="16"
                />
                {/* Closed (Emerald) */}
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth={hoveredSegment === 'CLOSED' ? '19' : '16'}
                  strokeDasharray={`${seg2Len} ${circumference}`}
                  strokeDashoffset={0}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredSegment('CLOSED')}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => router.push('/cases')}
                />
                {/* In Progress (Royal Blue) */}
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth={hoveredSegment === 'IN_PROGRESS' ? '19' : '16'}
                  strokeDasharray={`${seg1Len} ${circumference}`}
                  strokeDashoffset={-seg2Len}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredSegment('IN_PROGRESS')}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => router.push('/cases')}
                />
                {/* Action Required (Amber Gold) */}
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth={hoveredSegment === 'ACTION_REQUIRED' ? '19' : '16'}
                  strokeDasharray={`${seg3Len} ${circumference}`}
                  strokeDashoffset={-(seg2Len + seg1Len)}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredSegment('ACTION_REQUIRED')}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => router.push('/cases')}
                />
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="persian-nums text-2xl font-bold text-[#0F294A]">
                  {hoveredSegment === 'IN_PROGRESS'
                    ? `${toPersianDigits(inProgressPct)}٪`
                    : hoveredSegment === 'CLOSED'
                    ? `${toPersianDigits(closedPct)}٪`
                    : hoveredSegment === 'ACTION_REQUIRED'
                    ? `${toPersianDigits(actionRequiredPct)}٪`
                    : toPersianDigits(inProgress + closed + actionRequired)}
                </span>
                <span className="text-[11px] text-slate-500">
                  {hoveredSegment === 'IN_PROGRESS'
                    ? 'در حال رسیدگی'
                    : hoveredSegment === 'CLOSED'
                    ? 'مختومه'
                    : hoveredSegment === 'ACTION_REQUIRED'
                    ? 'در انتظار اقدام'
                    : 'کل پرونده‌های ثبت‌شده'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
                <span>در حال رسیدگی</span>
              </span>
              <span className="persian-nums font-bold text-slate-900">
                {toPersianDigits(inProgressPct)}٪ ({toPersianDigits(inProgress)})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#10B981]" />
                <span>مختومه</span>
              </span>
              <span className="persian-nums font-bold text-slate-900">
                {toPersianDigits(closedPct)}٪ ({toPersianDigits(closed)})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
                <span>در انتظار اقدام</span>
              </span>
              <span className="persian-nums font-bold text-slate-900">
                {toPersianDigits(actionRequiredPct)}٪ ({toPersianDigits(actionRequired)})
              </span>
            </div>
          </div>
        </div>

        {/* Widget 2: Recent Activities Timeline */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-[#0F294A]">فعالیت‌های اخیر</h2>
              <Link
                href="/approvals"
                className="text-xs font-medium text-[#1E40AF] hover:underline"
              >
                مشاهده همه
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {recentActivities.slice(0, 5).map((item) => (
                <Link
                  key={item.id}
                  href={item.relatedRoute}
                  className="flex items-start justify-between gap-3 py-3 transition-colors hover:bg-slate-50/80 -mx-2 px-2 rounded-lg"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-slate-800 leading-snug">
                      {item.title}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                      <span>{item.timeAgo}</span>
                    </div>
                  </div>
                  <ArrowUpLeft className="h-4 w-4 shrink-0 text-slate-300 mt-0.5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>کلیه رخدادها در گزارش ممیزی ثبت می‌شوند</span>
            <Link href="/approvals" className="font-medium text-[#0F294A] hover:underline">
              تاریخچه ممیزی
            </Link>
          </div>
        </div>

        {/* Widget 3: AI Legal Assistant Quick Card */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="h-12 w-12 shrink-0 rounded-2xl bg-[#0F294A] p-1 flex items-center justify-center overflow-hidden">
                {!botImgFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/images/legal-bot.svg"
                    alt="دستیار هوشمند حقوقی"
                    className="h-10 w-10 object-contain"
                    referrerPolicy="no-referrer"
                    onError={() => setBotImgFailed(true)}
                  />
                ) : (
                  <Bot className="h-6 w-6 text-[#F6DC7A]" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#0F294A]">دستیار هوشمند حقوقی</h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  سلام {currentUser.role === 'MANAGING_LAWYER' ? 'آقای نقدی' : currentUser.fullName}! چطور می‌توانم کمکتان کنم؟
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => router.push('/assistant?preset=brief')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-start text-xs font-medium text-slate-800 hover:border-[#1E40AF]/40 hover:bg-blue-50/50 transition-all duration-200"
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-[#1E40AF]" />
                  <span>تولید لایحه دفاعیه مستند به قوانین</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => router.push('/assistant?preset=strategy')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-start text-xs font-medium text-slate-800 hover:border-[#1E40AF]/40 hover:bg-blue-50/50 transition-all duration-200"
              >
                <span className="flex items-center gap-2.5">
                  <Scale className="h-4 w-4 text-[#D4AF37]" />
                  <span>تحلیل پرونده و پیشنهاد استراتژی دفاع</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => router.push('/assistant?preset=laws')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-start text-xs font-medium text-slate-800 hover:border-[#1E40AF]/40 hover:bg-blue-50/50 transition-all duration-200"
              >
                <span className="flex items-center gap-2.5">
                  <Gavel className="h-4 w-4 text-emerald-700" />
                  <span>استعلام از بانک قوانین و آرای وحدت رویه</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => router.push('/assistant?preset=sana')}
                className="flex w-full items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 text-start text-xs font-medium text-amber-950 hover:bg-amber-50 transition-all duration-200"
              >
                <span className="flex items-center gap-2.5">
                  <Send className="h-4 w-4 text-amber-700" />
                  <span>آماده‌سازی ثبت در سامانه ثنا (با تأیید وکیل)</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-amber-600" />
              </button>
            </div>
          </div>

          <Link
            href="/assistant"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E40AF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E3A8A] transition-colors"
          >
            <Bot className="h-4 w-4" />
            <span>شروع گفت‌وگو با دستیار هوشمند</span>
          </Link>
        </div>
      </section>

      {/* Bottom Executive Strip: Priority Active Cases + Urgent HITL Queue Preview */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#0F294A]">
              پرونده‌های فعال با اولویت رسیدگی
            </h2>
            <Link href="/cases" className="text-xs font-medium text-[#1E40AF] hover:underline">
              مشاهده همه پرونده‌ها
            </Link>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 text-start">کلاسه پرونده</th>
                  <th className="py-2.5 text-start">عنوان و موکل</th>
                  <th className="py-2.5 text-start">حوزه / وضعیت</th>
                  <th className="py-2.5 text-start">جلسه بعدی</th>
                  <th className="py-2.5 text-end">خواسته مالی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {urgentCases.map((c) => {
                  const client = clients.find((cl) => cl.id === c.clientId);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => router.push('/cases')}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="persian-nums py-3 font-bold text-[#0F294A] whitespace-nowrap">
                        {c.caseNumber}
                      </td>
                      <td className="py-3 pe-3">
                        <div className="font-medium text-slate-900 line-clamp-1">
                          {c.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {client?.fullName ?? 'موکل ثبت‌شده'} · {c.courtBranch}
                        </div>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <div className="text-slate-700">{CASE_DOMAIN_LABELS[c.domain]}</div>
                        <div
                          className={`mt-0.5 text-[11px] font-medium ${
                            c.status === 'ACTION_REQUIRED'
                              ? 'text-amber-700'
                              : 'text-[#1E40AF]'
                          }`}
                        >
                          {CASE_STATUS_LABELS[c.status]}
                        </div>
                      </td>
                      <td className="persian-nums py-3 text-slate-600 whitespace-nowrap">
                        {c.nextHearingShamsi ?? 'تعیین‌نشده'}
                      </td>
                      <td className="persian-nums py-3 text-end font-medium text-slate-800 whitespace-nowrap">
                        {formatRialToToman(c.claimAmountRial)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-[#0F294A]">فوری در کارتابل تأیید</h2>
              <Link
                href="/approvals"
                className="text-xs font-medium text-[#1E40AF] hover:underline"
              >
                بررسی و امضا
              </Link>
            </div>

            {pendingTop.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                هیچ مأموریت منتظر تأییدی باقی نمانده است.
              </div>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {pendingTop.map((apr) => (
                  <div key={apr.id} className="py-3.5">
                    <div className="text-xs font-bold text-slate-900 leading-relaxed">
                      {apr.actionTitle}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 persian-nums">
                      پرونده {apr.caseNumber} · {apr.targetGateway}
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                      {apr.impactSummary}
                    </p>
                    <Link
                      href={`/approvals?id=${apr.id}`}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E40AF] hover:underline"
                    >
                      <span>بررسی پیش‌نویس و تصمیم‌گیری</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            قفل حاکمیتی HITL فعال است — هیچ لایحه‌ای بدون امضای وکیل ارسال نمی‌شود.
          </div>
        </div>
      </section>
    </div>
  );
}
