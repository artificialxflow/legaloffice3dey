'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bot,
  Briefcase,
  Calendar,
  FileText,
  GlobeLock,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { CaseDomain, CaseStatus, LegalCase } from '@/src/types/legal';
import {
  CASE_DOMAIN_LABELS,
  CASE_STATUS_LABELS,
  DOCUMENT_CATEGORY_LABELS,
  formatRialToToman,
  toPersianDigits,
} from '@/src/lib/format';

export default function CasesPage() {
  const router = useRouter();
  const { cases, clients, documents, createCase, updateCaseStatus, currentUser } =
    useLegalOffice();

  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'ALL' | CaseDomain>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CaseStatus>('ALL');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Create Case Form
  const [caseNumber, setCaseNumber] = useState('');
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState<CaseDomain>('REAL_ESTATE');
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [courtBranch, setCourtBranch] = useState('');
  const [opposingParty, setOpposingParty] = useState('');
  const [claimToman, setClaimToman] = useState('');
  const [nextHearing, setNextHearing] = useState('');
  const [summary, setSummary] = useState('');

  const filteredCases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      if (domainFilter !== 'ALL' && c.domain !== domainFilter) return false;
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      const cl = clients.find((item) => item.id === c.clientId);
      return (
        c.title.toLowerCase().includes(q) ||
        c.caseNumber.includes(q) ||
        c.opposingParty.toLowerCase().includes(q) ||
        (cl?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [cases, clients, domainFilter, search, statusFilter]);

  const selectedCase: LegalCase | undefined = useMemo(
    () => cases.find((c) => c.id === selectedCaseId),
    [cases, selectedCaseId]
  );

  const selectedCaseDocs = useMemo(
    () => (selectedCase ? documents.filter((d) => d.caseId === selectedCase.id) : []),
    [documents, selectedCase]
  );

  function handleCreateCase(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !clientId || !courtBranch.trim()) return;
    const numericToman = Number(claimToman.replace(/[^\d]/g, ''));
    const created = createCase({
      caseNumber,
      title,
      domain,
      courtBranch,
      opposingParty: opposingParty || 'طرف مقابل پرونده',
      claimAmountRial: numericToman > 0 ? numericToman * 10 : undefined,
      summary: summary || 'پرونده ثبت‌شده جهت رسیدگی و پیگیری قضایی.',
      nextHearingShamsi: nextHearing || undefined,
      clientId,
      assigneeName: currentUser.fullName,
    });
    setSelectedCaseId(created.id);
    setCaseNumber('');
    setTitle('');
    setCourtBranch('');
    setOpposingParty('');
    setClaimToman('');
    setNextHearing('');
    setSummary('');
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">مدیریت هوشمند پرونده‌ها</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            پیگیری دعاوی حقوقی، ملکی، تجاری و کیفری، وضعیت دادرسی و اتصال مستقیم به دستیار حقوقی
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/integrations/adliran"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0F294A] hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors whitespace-nowrap"
          >
            <GlobeLock className="h-4 w-4 text-[#1E40AF]" />
            <span>ورود از عدل ایران</span>
          </Link>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4 text-[#F6DC7A]" />
            <span>تشکیل پرونده جدید</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در کلاسه، عنوان دعوا، نام موکل یا طرف مقابل..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pe-3 ps-9 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { key: 'ALL', label: 'همه وضعیت‌ها' },
                  { key: 'IN_PROGRESS', label: 'در حال رسیدگی' },
                  { key: 'ACTION_REQUIRED', label: 'در انتظار اقدام' },
                  { key: 'CLOSED', label: 'مختومه' },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all whitespace-nowrap ${
                    statusFilter === item.key
                      ? 'bg-white text-[#0F294A] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 me-1">حوزه تخصصی:</span>
          {(
            [
              { key: 'ALL', label: 'همه حوزه‌ها' },
              { key: 'REAL_ESTATE', label: 'ملکی و ثبتی' },
              { key: 'COMMERCIAL', label: 'تجاری و شرکت‌ها' },
              { key: 'CIVIL', label: 'حقوقی و قراردادها' },
              { key: 'CRIMINAL', label: 'کیفری و جزایی' },
            ] as const
          ).map((dom) => (
            <button
              key={dom.key}
              type="button"
              onClick={() => setDomainFilter(dom.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                domainFilter === dom.key
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {dom.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cases Data Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-[#F8FAFC] text-[11px] font-bold text-slate-500">
                <th className="px-5 py-3.5 text-start">کلاسه پرونده</th>
                <th className="px-4 py-3.5 text-start">عنوان و شعبه رسیدگی</th>
                <th className="px-4 py-3.5 text-start">موکل</th>
                <th className="px-4 py-3.5 text-start">حوزه</th>
                <th className="px-4 py-3.5 text-start">وضعیت</th>
                <th className="px-4 py-3.5 text-start">جلسه بعدی</th>
                <th className="px-5 py-3.5 text-end">خواسته مالی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    پرونده‌ای با فیلترهای انتخاب‌شده یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => {
                  const client = clients.find((item) => item.id === c.clientId);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCaseId(c.id)}
                      className="cursor-pointer transition-colors hover:bg-blue-50/40"
                    >
                      <td className="persian-nums px-5 py-3.5 font-bold text-[#0F294A] whitespace-nowrap">
                        {c.caseNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{c.title}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {c.courtBranch} · طرف مقابل: {c.opposingParty}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700 whitespace-nowrap">
                        {client?.fullName ?? '—'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {CASE_DOMAIN_LABELS[c.domain]}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            c.status === 'CLOSED'
                              ? 'text-emerald-700'
                              : c.status === 'ACTION_REQUIRED'
                              ? 'text-amber-700'
                              : 'text-[#1E40AF]'
                          }`}
                        >
                          {CASE_STATUS_LABELS[c.status]}
                        </span>
                      </td>
                      <td className="persian-nums px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {c.nextHearingShamsi ?? '—'}
                      </td>
                      <td className="persian-nums px-5 py-3.5 text-end font-medium text-slate-800 whitespace-nowrap">
                        {formatRialToToman(c.claimAmountRial)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Case Detail Drawer */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]">
          <button
            type="button"
            className="flex-1"
            onClick={() => setSelectedCaseId(null)}
            aria-label="بستن کشوی پرونده"
          />
          <div className="w-full max-w-xl bg-white h-full overflow-y-auto zero-shift-scroll p-6 shadow-2xl space-y-5 animate-fade-slide-in">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="persian-nums text-xs font-bold text-[#1E40AF]">
                  پرونده کلاسه {selectedCase.caseNumber} · {CASE_DOMAIN_LABELS[selectedCase.domain]}
                </div>
                <h2 className="mt-1 text-base font-bold text-[#0F294A] leading-relaxed">
                  {selectedCase.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCaseId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Key Case Metadata */}
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs">
              <div>
                <div className="text-[11px] text-slate-500">موکل</div>
                <div className="mt-0.5 font-bold text-slate-900">
                  {clients.find((cl) => cl.id === selectedCase.clientId)?.fullName ?? '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">طرف مقابل</div>
                <div className="mt-0.5 font-bold text-slate-900">{selectedCase.opposingParty}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">مرجع و شعبه رسیدگی</div>
                <div className="mt-0.5 font-medium text-slate-800">{selectedCase.courtBranch}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">ارزش خواسته مالی</div>
                <div className="persian-nums mt-0.5 font-bold text-slate-900">
                  {formatRialToToman(selectedCase.claimAmountRial)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">مسئول پیگیری</div>
                <div className="mt-0.5 font-medium text-slate-800">{selectedCase.assigneeName}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">وقت رسیدگی بعدی</div>
                <div className="persian-nums mt-0.5 font-bold text-amber-800 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{selectedCase.nextHearingShamsi ?? 'تعیین‌نشده'}</span>
                </div>
              </div>
            </div>

            {/* Inline Status Control */}
            <div>
              <label className="block text-xs font-bold text-[#0F294A] mb-2">
                تغییر وضعیت دادرسی پرونده
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['IN_PROGRESS', 'ACTION_REQUIRED', 'CLOSED'] as CaseStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateCaseStatus(selectedCase.id, st)}
                    className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                      selectedCase.status === st
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {CASE_STATUS_LABELS[st]}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div>
              <h3 className="text-xs font-bold text-[#0F294A] mb-1.5">خلاصه حقوقی پرونده</h3>
              <p className="text-xs leading-loose text-slate-700 bg-slate-50 rounded-xl p-3.5">
                {selectedCase.summary}
              </p>
            </div>

            {/* Linked Documents */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-[#0F294A]">
                  اسناد و اوراق ثبت‌شده ({toPersianDigits(selectedCaseDocs.length)})
                </h3>
                <button
                  type="button"
                  onClick={() => router.push('/documents')}
                  className="text-[11px] font-medium text-[#1E40AF] hover:underline"
                >
                  بارگذاری سند جدید
                </button>
              </div>
              {selectedCaseDocs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                  هنوز سندی برای این پرونده بارگذاری نشده است.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedCaseDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="h-4 w-4 shrink-0 text-[#1E40AF]" />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 truncate">{doc.title}</div>
                          <div className="text-[11px] text-slate-500 persian-nums">
                            {DOCUMENT_CATEGORY_LABELS[doc.category]} · دقت OCR{' '}
                            {toPersianDigits(doc.ocr.confidencePercent)}٪
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Assistant Handoff CTA */}
            <div className="pt-4 border-t border-slate-100 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => router.push(`/assistant?caseId=${selectedCase.id}&preset=brief`)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E40AF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E3A8A] transition-colors"
              >
                <Bot className="h-4 w-4" />
                <span>تحلیل هوشمند و تهیه پیش‌نویس لایحه</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCaseId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Case Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0F294A] flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#D4AF37]" />
                <span>تشکیل پرونده قضایی جدید</span>
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    شماره پرونده / بایگانی
                  </label>
                  <input
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    placeholder="مثلاً: ۱۴۰۳۰۹۵۰ (خالی = خودکار)"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    حوزه تخصصی دعوا *
                  </label>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value as CaseDomain)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="REAL_ESTATE">ملکی و ثبتی</option>
                    <option value="COMMERCIAL">تجاری و شرکت‌ها</option>
                    <option value="CIVIL">حقوقی و قراردادها</option>
                    <option value="CRIMINAL">کیفری و جزایی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  عنوان و موضوع پرونده *
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: الزام به تنظیم سند رسمی آپارتمان پلاک ثبتی ۴۱۲"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    انتخاب موکل *
                  </label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    {clients.map((cl) => (
                      <option key={cl.id} value={cl.id}>
                        {cl.fullName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    طرف مقابل دعوا
                  </label>
                  <input
                    type="text"
                    value={opposingParty}
                    onChange={(e) => setOpposingParty(e.target.value)}
                    placeholder="نام خوانده / مشتکی‌عنه"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    مرجع و شعبه رسیدگی *
                  </label>
                  <input
                    required
                    type="text"
                    value={courtBranch}
                    onChange={(e) => setCourtBranch(e.target.value)}
                    placeholder="مثلاً: شعبه ۱۴ دادگاه عمومی حقوقی تهران"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ارزش خواسته (تومان)
                  </label>
                  <input
                    type="text"
                    value={claimToman}
                    onChange={(e) => setClaimToman(e.target.value)}
                    placeholder="مثلاً: 5000000000"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  تاریخ شمسی جلسه رسیدگی بعدی (اختیاری)
                </label>
                <input
                  type="text"
                  value={nextHearing}
                  onChange={(e) => setNextHearing(e.target.value)}
                  placeholder="۱۴۰۳/۱۰/۱۵"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  شرح مختصر پرونده و خواسته
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="خلاصه ادعاها، مستندات و هدف حقوقی..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F294A] px-5 py-2 text-xs font-bold text-white hover:bg-[#163660]"
                >
                  ثبت نهایی پرونده
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
