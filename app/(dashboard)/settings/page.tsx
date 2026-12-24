'use client';

import React from 'react';
import {
  Check,
  Database,
  Lock,
  Plug,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { toPersianDigits } from '@/src/lib/format';

export default function SettingsPage() {
  const {
    integrations,
    governancePolicy,
    toggleIntegration,
    updateGovernancePolicy,
  } = useLegalOffice();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
          تنظیمات دفتر، حاکمیت HITL و یکپارچه‌سازی سامانه‌ها
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          پیکربندی درگاه‌های سامانه ثنا، موتور محلی OCR و قوانین، قواعد تأیید وکیل و ماتریس سطوح دسترسی
        </p>
      </div>

      {/* Governance HITL Rules + Office Identity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
            <h2 className="text-sm font-bold text-[#0F294A]">
              سیاست‌های حاکمیتی نظارت وکیل (Human-in-the-Loop)
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                key: 'requireApprovalForSana' as const,
                title: 'الزام تأیید وکیل پیش از ثبت در سامانه ثنا / عدل‌ایران',
                desc: 'کلیه لوایح و دادخواست‌های تهیه‌شده توسط دستیار هوشمند پیش از ارسال در کارتابل تأیید قفل می‌شوند.',
                value: governancePolicy.requireApprovalForSana,
              },
              {
                key: 'requireApprovalForClientNotice' as const,
                title: 'الزام تأیید وکیل پیش از ارسال ابلاغیه رسمی به موکل',
                desc: 'ارسال هرگونه پیام رسمی یا گزارش پیشرفت پرونده به موکل نیازمند امضای تأیید مدیر دفتر است.',
                value: governancePolicy.requireApprovalForClientNotice,
              },
              {
                key: 'requireApprovalForContracts' as const,
                title: 'الزام بررسی وکیل برای نهایی‌سازی قراردادها و متمم‌ها',
                desc: 'نسخه نهایی قراردادهای تجاری و ملکی پیش از تحویل به طرفین وارد صف بررسی می‌شود.',
                value: governancePolicy.requireApprovalForContracts,
              },
              {
                key: 'autoRunPersianOcr' as const,
                title: 'اجرای خودکار موتور OCR فارسی هنگام بارگذاری اسناد',
                desc: 'استخراج متن فارسی، مبالغ، تاریخ‌های شمسی و شماره‌های ثبتی به‌صورت آنی روی سرور محلی.',
                value: governancePolicy.autoRunPersianOcr,
              },
            ].map((rule) => (
              <div
                key={rule.key}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900">{rule.title}</div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rule.value}
                  onClick={() => updateGovernancePolicy({ [rule.key]: !rule.value })}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    rule.value ? 'bg-[#0F294A]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      rule.value ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Sovereign Deployment Stack Info */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Server className="h-4 w-4 text-[#1E40AF]" />
            <h2 className="text-sm font-bold text-[#0F294A]">
              مشخصات استقرار اختصاصی (سرور داخلی ایران)
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-xl bg-[#F8FAFC] p-3.5">
              <div className="font-bold text-[#0F294A]">هویت دفتر وکالت</div>
              <div className="mt-1 text-slate-600">دفتر وکالت سعید نقدی — وکیل پایه یک دادگستری</div>
              <div className="mt-0.5 text-[11px] text-slate-500 persian-nums">
                شماره پروانه: ۱۸۴۵۲ کانون وکلای دادگستری مرکز · نگهداری بایگانی:{' '}
                {toPersianDigits(governancePolicy.archiveRetentionYears)} سال
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] p-3.5 space-y-1.5">
              <div className="font-bold text-[#0F294A] flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-[#1E40AF]" />
                <span>معماری آماده تحویل بک‌اند تولیدی</span>
              </div>
              <div className="text-[11px] leading-relaxed text-slate-600">
                مدل داده MySQL در <span className="font-mono text-slate-800">prisma/schema.prisma</span> و تنظیمات محیطی در <span className="font-mono text-slate-800">env.example</span> برای اتصال مستقیم به پشته Laravel API + Python AI/OCR + MySQL + Redis + Docker آماده شده است.
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3.5 text-[11px] text-emerald-950 leading-relaxed">
              <span className="font-bold">استقلال کامل شبکه (Zero-CDN): </span>
              کلیه فونت‌های فارسی (Shabnam)، آیکون‌ها و نشان‌های برداری به‌صورت ۱۰۰٪ محلی بارگذاری می‌شوند و هیچ درخواستی به سرورهای خارجی ارسال نمی‌گردد.
            </div>
          </div>
        </div>
      </div>

      {/* External & Local Gateways */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Plug className="h-4 w-4 text-[#1E40AF]" />
          <h2 className="text-sm font-bold text-[#0F294A]">
            درگاه‌های یکپارچه‌سازی و سرویس‌های محلی
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {integrations.map((intg) => (
            <div
              key={intg.id}
              className="rounded-xl border border-slate-200/80 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#0F294A]">{intg.name}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {intg.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={intg.enabled}
                    onClick={() => toggleIntegration(intg.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      intg.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        intg.enabled ? '-translate-x-6' : '-translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 persian-nums">
                <span className="font-mono text-[10px] text-slate-500">{intg.endpoint}</span>
                <span>
                  {intg.requiresLawyerApproval ? 'نیازمند تأیید وکیل · ' : ''}
                  همگام‌سازی: {intg.lastSyncShamsi}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RBAC Permissions Matrix */}
      <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 flex items-center gap-2">
          <Users className="h-4 w-4 text-[#0F294A]" />
          <h2 className="text-sm font-bold text-[#0F294A]">ماتریس سطوح دسترسی کاربران دفتر (RBAC)</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-[#F8FAFC] text-[11px] font-bold text-slate-500">
                <th className="px-6 py-3 text-start">عملیات / مجوز</th>
                <th className="px-4 py-3 text-center">وکیل مدیر (سعید نقدی)</th>
                <th className="px-4 py-3 text-center">کارشناس حقوقی</th>
                <th className="px-4 py-3 text-center">منشی دفتر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { label: 'ثبت و ویرایش موکلان و تقویم جلسات', lawyer: true, expert: true, sec: true },
                { label: 'بارگذاری اسناد و اجرای OCR فارسی', lawyer: true, expert: true, sec: true },
                { label: 'استفاده از دستیار هوشمند و تهیه پیش‌نویس', lawyer: true, expert: true, sec: false },
                { label: 'تأیید یا رد نهایی مأموریت‌های ثنا و HITL', lawyer: true, expert: false, sec: false },
                { label: 'تغییر سیاست‌های حاکمیتی و مشاهده ممیزی کل', lawyer: true, expert: false, sec: false },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="px-6 py-3 font-medium text-slate-800">{row.label}</td>
                  <td className="px-4 py-3 text-center">
                    <Check className="h-4 w-4 text-emerald-600 mx-auto" />
                  </td>
                  <td className="px-4 py-3 text-center">
                    {row.expert ? (
                      <Check className="h-4 w-4 text-emerald-600 mx-auto" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-300 mx-auto" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {row.sec ? (
                      <Check className="h-4 w-4 text-emerald-600 mx-auto" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-300 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
