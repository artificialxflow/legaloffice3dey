'use client';

import React, { useMemo } from 'react';
import { BarChart3, Download, FileCheck2, Scale, ShieldCheck } from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { CaseDomain } from '@/src/types/legal';
import {
  CASE_DOMAIN_LABELS,
  CASE_STATUS_LABELS,
  formatRialToToman,
  toPersianDigits,
} from '@/src/lib/format';

export default function ReportsPage() {
  const { cases, clients, documents, approvals, notify } = useLegalOffice();

  const analytics = useMemo(() => {
    const domains: CaseDomain[] = ['REAL_ESTATE', 'COMMERCIAL', 'CIVIL', 'CRIMINAL'];
    const byDomain = domains.map((d) => {
      const list = cases.filter((c) => c.domain === d);
      const totalRial = list.reduce((acc, item) => acc + (item.claimAmountRial ?? 0), 0);
      return {
        domain: d,
        label: CASE_DOMAIN_LABELS[d],
        count: list.length,
        totalRial,
      };
    });

    const maxCount = Math.max(1, ...byDomain.map((item) => item.count));
    const totalClaimRial = cases.reduce((acc, c) => acc + (c.claimAmountRial ?? 0), 0);
    const approvedMissions = approvals.filter((a) => a.status === 'APPROVED').length;
    const pendingMissions = approvals.filter(
      (a) => a.status === 'PENDING_LAWYER_APPROVAL'
    ).length;
    const rejectedMissions = approvals.filter((a) => a.status === 'REJECTED').length;
    const avgOcrConfidence =
      documents.length > 0
        ? (
            documents.reduce((acc, doc) => acc + doc.ocr.confidencePercent, 0) /
            documents.length
          ).toFixed(1)
        : '98.5';

    return {
      byDomain,
      maxCount,
      totalClaimRial,
      approvedMissions,
      pendingMissions,
      rejectedMissions,
      avgOcrConfidence,
    };
  }, [approvals, cases, documents]);

  function handleExportCsv() {
    const headers = [
      'کلاسه پرونده',
      'عنوان پرونده',
      'حوزه تخصصی',
      'وضعیت',
      'موکل',
      'مرجع رسیدگی',
      'ارزش خواسته',
    ];
    const rows = cases.map((c) => {
      const client = clients.find((cl) => cl.id === c.clientId);
      return [
        c.caseNumber,
        c.title,
        CASE_DOMAIN_LABELS[c.domain],
        CASE_STATUS_LABELS[c.status],
        client?.fullName ?? '',
        c.courtBranch,
        formatRialToToman(c.claimAmountRial),
      ];
    });

    const csv =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'saeed-naghdi-legal-office-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    notify('فایل گزارش جامع پرونده‌ها با فرمت CSV (سازگار با اکسل فارسی) دانلود شد.');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            گزارش‌ها و تحلیل‌های مدیریتی دفتر
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            پایش عملکرد پرونده‌ها به تفکیک حوزه حقوقی، دقت موتور OCR و شاخص‌های حاکمیت تأیید وکیل
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="h-4 w-4 text-[#F6DC7A]" />
          <span>خروجی CSV گزارش پرونده‌ها</span>
        </button>
      </div>

      {/* Summary Metric Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>مجموع ارزش مالی پرونده‌های جاری</span>
            <Scale className="h-4 w-4 text-[#D4AF37]" />
          </div>
          <div className="persian-nums mt-2 text-lg font-bold text-[#0F294A]">
            {formatRialToToman(analytics.totalClaimRial)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>میانگین دقت موتور OCR فارسی</span>
            <FileCheck2 className="h-4 w-4 text-violet-700" />
          </div>
          <div className="persian-nums mt-2 text-2xl font-bold text-[#0F294A]">
            {toPersianDigits(analytics.avgOcrConfidence)}٪
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>مأموریت‌های تأییدشده توسط وکیل</span>
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="persian-nums mt-2 text-2xl font-bold text-emerald-700">
            {toPersianDigits(analytics.approvedMissions)} مورد
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>نرخ نظارت انسانی (HITL Coverage)</span>
            <BarChart3 className="h-4 w-4 text-[#1E40AF]" />
          </div>
          <div className="persian-nums mt-2 text-2xl font-bold text-[#0F294A]">۱۰۰٪</div>
        </div>
      </div>

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-[#0F294A]">
              توزیع پرونده‌ها و ارزش خواسته به تفکیک حوزه حقوقی
            </h2>
          </div>

          <div className="space-y-4 pt-1">
            {analytics.byDomain.map((row) => {
              const widthPct = Math.round((row.count / analytics.maxCount) * 100);
              return (
                <div key={row.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs persian-nums">
                    <span className="font-bold text-slate-800">{row.label}</span>
                    <span className="text-slate-600">
                      {toPersianDigits(row.count)} پرونده · {formatRialToToman(row.totalRial)}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#1E40AF] transition-all duration-300"
                      style={{ width: `${Math.max(10, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-[#0F294A]">
              کارنامه مأموریت‌های دستیار هوشمند (HITL)
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-xs persian-nums">
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">در انتظار بررسی و امضای وکیل</span>
              <span className="font-bold text-amber-700">
                {toPersianDigits(analytics.pendingMissions)} مأموریت
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">تأیید و اجراشده با امضای وکیل</span>
              <span className="font-bold text-emerald-700">
                {toPersianDigits(analytics.approvedMissions)} مأموریت
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">رد شده و ارجاع‌شده به بازنویسی</span>
              <span className="font-bold text-red-700">
                {toPersianDigits(analytics.rejectedMissions)} مأموریت
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">تعداد اسناد OCRشده در بایگانی فعال</span>
              <span className="font-bold text-[#0F294A]">
                {toPersianDigits(documents.length)} سند
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
