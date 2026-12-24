'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Chrome,
  Copy,
  Database,
  Gauge,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useLegalOffice, AdliranImportApplyPayload } from '@/src/context/LegalOfficeContext';
import { SAMPLE_ADLIRAN_TEST_BATCH } from '@/src/data/seed';
import { AdliranSpeedMode, SyncTokenSummary } from '@/src/types/legal';
import {
  ADLIRAN_SOURCE_LABELS,
  ADLIRAN_SPEED_LABELS,
  formatDurationPersian,
  toPersianDigits,
} from '@/src/lib/format';

export default function AdliranIntegrationPage() {
  const { adliranSyncJobs, applyAdliranImportResult, notify } = useLegalOffice();

  const [activeTab, setActiveTab] = useState<'GUIDE' | 'STATUS'>('GUIDE');
  const [speedMode, setSpeedMode] = useState<AdliranSpeedMode>('NORMAL');

  // Sync Token Management (only hashes stored server-side; plaintext revealed once on creation)
  const [tokens, setTokens] = useState<SyncTokenSummary[]>([]);
  const [newlyCreatedToken, setNewlyCreatedToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(false);

  // Safe In-Panel Test Import state
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');

  const origin = useMemo(
    () => (typeof window !== 'undefined' ? window.location.origin : 'https://law.saeednaghdi.ir'),
    []
  );

  useEffect(() => {
    let active = true;
    fetch('/api/integrations/adliran/tokens')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.tokens)) {
          setTokens(data.tokens);
        }
      })
      .catch(() => {
        // Non-fatal on initial load
      });
    return () => {
      active = false;
    };
  }, []);

  const latestJob = adliranSyncJobs[0] ?? null;
  const activeTokens = tokens.filter((t) => t.isActive);

  async function handleGenerateToken(revokeExisting: boolean) {
    setTokenLoading(true);
    try {
      const res = await fetch('/api/integrations/adliran/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: 'کلید همگام‌سازی مرورگر وکیل',
          revokeExisting,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'ساخت کلید همگام‌سازی ناموفق بود.', 'warning');
        return;
      }
      setNewlyCreatedToken(data.token);
      setTokens(data.tokens || []);
      notify(
        revokeExisting
          ? 'کلید قبلی باطل و کلید تازه با موفقیت ساخته شد.'
          : 'کلید شخصی همگام‌سازی ساخته شد؛ اکنون آن را کپی کنید.'
      );
    } catch {
      notify('خطا در ارتباط با سرور هنگام ساخت کلید.', 'warning');
    } finally {
      setTokenLoading(false);
    }
  }

  async function handleRevokeToken(tokenId: string) {
    try {
      const res = await fetch(`/api/integrations/adliran/tokens?id=${encodeURIComponent(tokenId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.tokens)) {
        setTokens(data.tokens);
        setNewlyCreatedToken(null);
        notify('کلید همگام‌سازی باطل شد و دیگر معتبر نیست.', 'info');
      }
    } catch {
      notify('خطا در ابطال کلید.', 'warning');
    }
  }

  function copyText(text: string, label: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        notify(`${label} در حافظه کپی شد.`);
      });
    }
  }

  // Safe bookmarklet snippet (copyable text — never executes untrusted code in panel)
  const bookmarkletSnippet = useMemo(() => {
    const tokenPlaceholder = newlyCreatedToken ?? 'YOUR_SYNC_TOKEN';
    const delayMs = speedMode === 'SLOW' ? 5000 : speedMode === 'FAST' ? 1000 : 3000;
    const cfg = JSON.stringify({
      endpoint: `${origin}/api/integrations/adliran/import`,
      speedMode,
      delayMs,
      token: tokenPlaceholder,
    });
    return `javascript:(function(){if(location.hostname!=='lawyer.adliran.ir'){alert('لطفاً ابتدا در سامانه خودکاربری وکلا (lawyer.adliran.ir) وارد شوید.');return;}var C=${cfg};window.__adliranCfg=C;alert('ابزار همگام‌سازی امن آماده است (سرعت: '+C.speedMode+'، بدون ذخیره رمز عبور). برای استخراج کامل، افزونه کروم را استفاده کنید.');})();`;
  }, [newlyCreatedToken, origin, speedMode]);

  async function handleRunSafeTestImport() {
    setImporting(true);
    setImportError('');
    try {
      const res = await fetch('/api/integrations/adliran/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-test': '1',
        },
        body: JSON.stringify({
          source: 'TEST_SIMULATION',
          speedMode,
          contracts: SAMPLE_ADLIRAN_TEST_BATCH,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportError(data.error || 'اجرای تست استخراج ناموفق بود.');
        return;
      }

      applyAdliranImportResult(data as AdliranImportApplyPayload);
      setActiveTab('STATUS');
      notify(
        `تست امن استخراج کامل شد: ${toPersianDigits(data.job.newClientsCount)} موکل جدید، ${toPersianDigits(data.job.duplicateCount)} تکراری.`
      );
    } catch {
      setImportError('خطا در ارسال درخواست به اندپوینت داخلی.');
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            ورود امن موکلان و ابلاغیه‌ها از عدل ایران
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            استخراج مستقیم از سشن فعال مرورگر خود وکیل در سامانه <span dir="ltr" className="font-mono text-slate-700">lawyer.adliran.ir</span> — بدون دریافت رمز ثنا یا کد پیامکی
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunSafeTestImport}
          disabled={importing}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] disabled:opacity-60 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 text-[#F6DC7A] ${importing ? 'animate-spin' : ''}`} />
          <span>{importing ? 'در حال اجرای تست...' : 'اجرای تست امن استخراج'}</span>
        </button>
      </div>

      {/* Zero-Password Security Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-xs">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="font-bold text-emerald-950">
              سیاست امنیتی صفر-رمز فعال است
            </div>
            <p className="mt-0.5 leading-relaxed text-emerald-900/90">
              این سامانه هیچ فرمی برای دریافت رمز عبور ثنا یا کد پیامکی ندارد و کوکی‌های ورود شما ذخیره نمی‌شوند. استخراج صرفاً از مرورگر خودتان با کلید شخصی قابل ابطال انجام می‌پذیرد.
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-emerald-800 whitespace-nowrap self-start sm:self-center">
          آماده اتصال امن
        </span>
      </div>

      {/* Primary Two-Tab Bar matching reference layout */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('GUIDE')}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeTab === 'GUIDE'
              ? 'bg-[#0F294A] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>راهنمای اتصال</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('STATUS')}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeTab === 'STATUS'
              ? 'bg-[#0F294A] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Database className="h-4 w-4" />
          <span>وضعیت استخراج</span>
        </button>
      </div>

      {importError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{importError}</span>
        </div>
      )}

      {/* TAB 1: CONNECTION GUIDE */}
      {activeTab === 'GUIDE' && (
        <div className="space-y-5">
          {/* Speed Selector Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F294A]">
              <Gauge className="h-4 w-4 text-[#1E40AF]" />
              <span>تنظیم سرعت خواندن در ویجت استخراج</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {(
                [
                  {
                    key: 'SLOW' as const,
                    title: 'آهسته',
                    desc: 'حدود ۵ ثانیه تأخیر بین هر قرارداد — مناسب اینترنت ضعیف',
                  },
                  {
                    key: 'NORMAL' as const,
                    title: 'عادی (پیشنهادی)',
                    desc: 'حدود ۳ ثانیه تأخیر — پایدار و ایمن برای سشن عدل ایران',
                  },
                  {
                    key: 'FAST' as const,
                    title: 'سریع',
                    desc: '۱ ثانیه تأخیر با بازگشت خودکار به حالت عادی در صورت کندی',
                  },
                ]
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSpeedMode(opt.key)}
                  className={`rounded-xl border p-3.5 text-start transition-all ${
                    speedMode === opt.key
                      ? 'border-[#1E40AF] bg-[#EEF5FF] ring-1 ring-[#1E40AF]/20'
                      : 'border-slate-200/80 bg-[#F8FAFC] hover:bg-white'
                  }`}
                >
                  <div className="text-xs font-bold text-[#0F294A]">{opt.title}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {opt.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Two Methods Grid: Extension (Recommended) + Bookmarklet */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
            {/* Recommended: Chrome Extension MV3 */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold text-[#1E40AF]">
                      روش پیشنهادی
                    </span>
                    <h2 className="mt-1 flex items-center gap-2 text-base font-bold text-[#0F294A]">
                      <Chrome className="h-5 w-5 text-[#1E40AF]" />
                      <span>افزونه کروم (Manifest V3)</span>
                    </h2>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-slate-600">
                  پوشه آماده و مستقل <span dir="ltr" className="font-mono font-bold text-slate-800">browser-extension/</span> در ریشه پروژه ساخته شده است و فقط روی دامنه <span dir="ltr" className="font-mono text-slate-800">lawyer.adliran.ir</span> فعال می‌شود.
                </p>

                <ol className="space-y-2.5 text-xs text-slate-700 leading-relaxed list-decimal list-inside">
                  <li>
                    در مرورگر کروم به آدرس{' '}
                    <span dir="ltr" className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                      chrome://extensions
                    </span>{' '}
                    بروید و حالت <span className="font-bold">Developer mode</span> را روشن کنید.
                  </li>
                  <li>
                    روی <span className="font-bold">Load unpacked</span> بزنید و پوشه{' '}
                    <span dir="ltr" className="font-mono font-bold text-slate-800">
                      browser-extension/
                    </span>{' '}
                    را انتخاب کنید.
                  </li>
                  <li>
                    کلید همگام‌سازی شخصی (سمت چپ) را در پاپ‌آپ افزونه قرار دهید و سرعت خواندن را انتخاب کنید.
                  </li>
                  <li>
                    مثل همیشه وارد حساب خود در عدل ایران شوید و روی «شروع استخراج» کلیک کنید.
                  </li>
                </ol>

                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 text-[11px] text-slate-600 space-y-1.5">
                  <div className="font-bold text-[#0F294A]">فایل‌های داخل browser-extension/</div>
                  <div dir="ltr" className="font-mono text-start space-y-1 text-slate-700">
                    <div>manifest.json — Manifest V3 (host: lawyer.adliran.ir)</div>
                    <div>popup.html / popup.js — تنظیم آدرس، توکن و سرعت</div>
                    <div>content.js — استخراج امن سشن مرورگر و ارسال دسته‌ای</div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>محدودیت مجوز: activeTab · storage</span>
                <span className="font-bold text-emerald-700">سرعت فعال: {speedMode === 'SLOW' ? 'آهسته' : speedMode === 'FAST' ? 'سریع' : 'عادی'}</span>
              </div>
            </div>

            {/* Alternative: Bookmarklet + SyncToken Manager */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-bold text-slate-500">
                    روش جایگزین
                  </span>
                  <h2 className="mt-1 flex items-center gap-2 text-base font-bold text-[#0F294A]">
                    <Bookmark className="h-5 w-5 text-[#D4AF37]" />
                    <span>نشانک مرورگر (Bookmarklet) و کلید شخصی</span>
                  </h2>
                </div>

                {/* Sync Token Panel */}
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
                      <KeyRound className="h-4 w-4 text-[#1E40AF]" />
                      <span>کلید شخصی همگام‌سازی (Sync Token)</span>
                    </span>
                    <button
                      type="button"
                      disabled={tokenLoading}
                      onClick={() => handleGenerateToken(activeTokens.length > 0)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#163660] disabled:opacity-60 whitespace-nowrap"
                    >
                      <RefreshCw className={`h-3 w-3 text-[#F6DC7A] ${tokenLoading ? 'animate-spin' : ''}`} />
                      <span>ساخت کلید تازه</span>
                    </button>
                  </div>

                  {newlyCreatedToken && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-amber-800">
                        این کلید فقط یک‌بار کامل نمایش داده می‌شود؛ اکنون کپی کنید:
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          dir="ltr"
                          value={newlyCreatedToken}
                          className="h-9 flex-1 rounded-lg border border-amber-300 bg-white px-2.5 font-mono text-[11px] text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => copyText(newlyCreatedToken, 'کلید همگام‌سازی')}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F294A] hover:bg-slate-50"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>کپی</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTokens.length === 0 ? (
                    <p className="text-[11px] text-slate-500">
                      هنوز کلید فعالی ساخته نشده است. برای اتصال افزونه یا نشانک، «ساخت کلید تازه» را بزنید.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {activeTokens.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px]"
                        >
                          <div className="min-w-0">
                            <div dir="ltr" className="font-mono font-bold text-slate-800">
                              {t.tokenPrefix}
                            </div>
                            <div className="text-[10px] text-slate-500 persian-nums">
                              ساخت: {t.createdAtShamsi}
                              {t.lastUsedShamsi ? ` · آخرین استفاده: ${t.lastUsedShamsi}` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRevokeToken(t.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700 hover:bg-red-100 shrink-0"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>ابطال</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bookmarklet Copy Area */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700">
                    اسکریپت نشانک مرورگر (Bookmarklet)
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    روی نوار نشانک‌های مرورگر کلیک راست کرده و گزینه «افزودن صفحه / Add page» را بزنید، سپس کد زیر را در فیلد آدرس (URL) قرار دهید:
                  </p>
                  <textarea
                    readOnly
                    dir="ltr"
                    rows={3}
                    value={bookmarkletSnippet}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5 font-mono text-[10px] text-slate-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyText(bookmarkletSnippet, 'کد نشانک مرورگر')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E40AF]/30 bg-[#EEF5FF] px-4 py-2 text-xs font-bold text-[#1E40AF] hover:bg-blue-100/80 transition-colors"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>کپی کد نشانک مرورگر</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                آدرس اندپوینت دریافت: <span dir="ltr" className="font-mono text-slate-700">POST /api/integrations/adliran/import</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXTRACTION STATUS */}
      {activeTab === 'STATUS' && (
        <div className="space-y-5">
          {!latestJob ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1E40AF]">
                <Database className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F294A]">
                  هنوز استخراجی انجام نشده است
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  پس از اجرای افزونه کروم، نشانک مرورگر یا «اجرای تست امن استخراج»، آمار دقیق و فهرست موارد اضافه‌شده در این بخش نمایش داده می‌شود.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunSafeTestImport}
                disabled={importing}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#163660]"
              >
                <RefreshCw className={`h-4 w-4 text-[#F6DC7A] ${importing ? 'animate-spin' : ''}`} />
                <span>اجرای تست امن استخراج</span>
              </button>
            </div>
          ) : (
            <>
              {/* Up-to-date notice banner */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                  <div>
                    <div className="font-bold text-emerald-950">
                      اطلاعات موکلان و ابلاغیه‌ها به‌روز است
                    </div>
                    <div className="text-emerald-900/80 persian-nums mt-0.5">
                      آخرین استخراج در {latestJob.finishedShamsi} · منبع: {ADLIRAN_SOURCE_LABELS[latestJob.source]} · سرعت: {ADLIRAN_SPEED_LABELS[latestJob.speedMode]}
                    </div>
                  </div>
                </div>
                <span className="persian-nums text-xs font-bold text-emerald-900">
                  مدت زمان: {formatDurationPersian(latestJob.durationSec)}
                </span>
              </div>

              {/* Dual Progress Bars & Numeric Summary Cards matching reference screenshot */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 space-y-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs persian-nums">
                      <span className="font-bold text-[#0F294A]">خواندن در مرورگر شما</span>
                      <span className="text-slate-600">
                        {toPersianDigits(latestJob.readCount)} از {toPersianDigits(latestJob.totalContracts)} قرارداد خوانده شد
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                        style={{
                          width: `${Math.round(
                            (latestJob.readCount / Math.max(1, latestJob.totalContracts)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs persian-nums">
                      <span className="font-bold text-[#0F294A]">ثبت و راستی‌آزمایی در پنل</span>
                      <span className="text-slate-600">
                        {toPersianDigits(latestJob.newClientsCount)} موکل جدید · {toPersianDigits(latestJob.duplicateCount)} تکراری
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#1E40AF] transition-all duration-300"
                        style={{
                          width: `${Math.round(
                            ((latestJob.newClientsCount + latestJob.duplicateCount) /
                              Math.max(1, latestJob.totalContracts)) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* 4 Numeric Counters */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 pt-2 border-t border-slate-100">
                  <div className="rounded-xl bg-[#F8FAFC] p-4 text-center">
                    <div className="persian-nums text-2xl font-bold text-[#0F294A]">
                      {toPersianDigits(latestJob.totalContracts)}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">قرارداد در عدل ایران</div>
                  </div>

                  <div className="rounded-xl border border-blue-200 bg-[#EEF5FF] p-4 text-center">
                    <div className="persian-nums text-2xl font-bold text-[#1E40AF]">
                      {toPersianDigits(latestJob.newClientsCount)}
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#0F294A]">موکل جدید</div>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] p-4 text-center">
                    <div className="persian-nums text-2xl font-bold text-amber-700">
                      {toPersianDigits(latestJob.duplicateCount)}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">تکراری (جلوگیری از درج)</div>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] p-4 text-center">
                    <div className="persian-nums text-2xl font-bold text-red-700">
                      {toPersianDigits(latestJob.failedCount)}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">ناموفق</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-[11px] text-slate-500">
                    نکته: با کلیک مجدد روی «اجرای تست امن استخراج»، می‌توانید تشخیص تکراری (Idempotency) را عملاً بررسی کنید.
                  </p>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/calendar"
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F294A] hover:bg-slate-50 whitespace-nowrap"
                    >
                      مشاهده ابلاغیه‌ها در تقویم
                    </Link>
                    <Link
                      href="/clients"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-bold text-white hover:bg-[#163660] whitespace-nowrap"
                    >
                      <Users className="h-3.5 w-3.5 text-[#F6DC7A]" />
                      <span>دیدن موکلان</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Latest Imported Records Table */}
              <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
                <div className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-[#0F294A]">
                  جزئیات آخرین موکلان، پرونده‌ها و ابلاغیه‌های پردازش‌شده
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/80 bg-[#F8FAFC] text-[11px] font-bold text-slate-500">
                        <th className="px-5 py-3 text-start">نوع</th>
                        <th className="px-4 py-3 text-start">عنوان / نام موکل</th>
                        <th className="px-4 py-3 text-start">شناسه</th>
                        <th className="px-4 py-3 text-start">نتیجه</th>
                        <th className="px-5 py-3 text-start">شرح</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {latestJob.recentRecords.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-medium text-slate-700 whitespace-nowrap">
                            {rec.kind === 'CLIENT'
                              ? 'موکل'
                              : rec.kind === 'NOTICE'
                              ? 'ابلاغیه'
                              : 'پرونده'}
                          </td>
                          <td className="px-4 py-3 font-bold text-[#0F294A]">
                            {rec.title}
                          </td>
                          <td className="persian-nums px-4 py-3 text-slate-600 whitespace-nowrap">
                            {toPersianDigits(rec.identifier)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`font-bold ${
                                rec.outcome === 'CREATED'
                                  ? 'text-emerald-700'
                                  : rec.outcome === 'DUPLICATE'
                                  ? 'text-amber-700'
                                  : 'text-red-700'
                              }`}
                            >
                              {rec.outcome === 'CREATED'
                                ? 'ثبت جدید'
                                : rec.outcome === 'DUPLICATE'
                                ? 'تکراری'
                                : 'ناموفق'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-500">{rec.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sync Job History */}
              {adliranSyncJobs.length > 1 && (
                <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
                  <div className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-[#0F294A]">
                    تاریخچه اجراهای استخراج ({toPersianDigits(adliranSyncJobs.length)})
                  </div>
                  <div className="divide-y divide-slate-100 text-xs persian-nums">
                    {adliranSyncJobs.map((job) => (
                      <div
                        key={job.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-[#0F294A]">
                            {ADLIRAN_SOURCE_LABELS[job.source]} · {job.finishedShamsi}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            کل: {toPersianDigits(job.totalContracts)} · جدید:{' '}
                            {toPersianDigits(job.newClientsCount)} · تکراری:{' '}
                            {toPersianDigits(job.duplicateCount)} · ناموفق:{' '}
                            {toPersianDigits(job.failedCount)}
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-slate-600">
                          مدت {formatDurationPersian(job.durationSec)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
