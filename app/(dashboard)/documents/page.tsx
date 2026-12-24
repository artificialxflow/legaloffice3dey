'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bot,
  FileSearch,
  FileText,
  GlobeLock,
  ScanText,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { CaseDocument, DocumentCategory } from '@/src/types/legal';
import { DOCUMENT_CATEGORY_LABELS, toPersianDigits } from '@/src/lib/format';

export default function DocumentsPage() {
  const router = useRouter();
  const { documents, cases, uploadAndOcrDocument } = useLegalOffice();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | DocumentCategory>('ALL');
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? '');
  const [uploadOpen, setUploadOpen] = useState(false);

  // Upload Form
  const [docTitle, setDocTitle] = useState('');
  const [docCaseId, setDocCaseId] = useState(cases[0]?.id ?? '');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('CONTRACT');
  const [docFileName, setDocFileName] = useState('');
  const [rawTextHint, setRawTextHint] = useState('');

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.ocr.extractedText.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, documents, search]);

  const activeDoc: CaseDocument | undefined =
    documents.find((d) => d.id === selectedDocId) ?? filteredDocs[0];

  const activeDocCase = useMemo(
    () => (activeDoc ? cases.find((c) => c.id === activeDoc.caseId) : undefined),
    [activeDoc, cases]
  );

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!docTitle.trim() || !docCaseId) return;
    const created = uploadAndOcrDocument({
      caseId: docCaseId,
      title: docTitle,
      category: docCategory,
      fileName: docFileName || 'scanned_legal_document.pdf',
      fileSizeKb: 820,
      rawTextHint,
    });
    setSelectedDocId(created.id);
    setDocTitle('');
    setDocFileName('');
    setRawTextHint('');
    setUploadOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            بایگانی هوشمند اسناد و OCR فارسی
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            بارگذاری امن، طبقه‌بندی خودکار اوراق قضایی و استخراج متن و موجودیت‌های کلیدی با موتور OCR محلی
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
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap"
          >
            <Upload className="h-4 w-4 text-[#F6DC7A]" />
            <span>بارگذاری سند و اجرای OCR</span>
          </button>
        </div>
      </div>

      {/* Search & Category Tabs */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی تمام‌متن در عنوان و متن استخراج‌شده OCR اسناد..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pe-3 ps-9 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {(
            [
              { key: 'ALL', label: 'همه اسناد' },
              { key: 'CONTRACT', label: 'قرارداد' },
              { key: 'DEFENSE_BRIEF', label: 'لایحه' },
              { key: 'PETITION', label: 'دادخواست' },
              { key: 'COURT_RULING', label: 'رأی و کارشناسی' },
              { key: 'JUDICIAL_NOTICE', label: 'ابلاغیه' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategoryFilter(cat.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all whitespace-nowrap ${
                categoryFilter === cat.key
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Archive + OCR Inspector Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Document List */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 text-xs font-bold text-[#0F294A]">
            اسناد بایگانی‌شده ({toPersianDigits(filteredDocs.length)} سند)
          </div>

          {filteredDocs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              سندی مطابق جستجوی شما یافت نشد.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredDocs.map((doc) => {
                const linkedCase = cases.find((c) => c.id === doc.caseId);
                const selected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`flex w-full items-start gap-3 px-5 py-4 text-start transition-colors ${
                      selected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        {doc.title}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 persian-nums">
                        <span>{DOCUMENT_CATEGORY_LABELS[doc.category]}</span>
                        <span>·</span>
                        <span>پرونده {linkedCase?.caseNumber ?? '—'}</span>
                        <span>·</span>
                        <span className="text-emerald-700 font-medium">
                          دقت OCR {toPersianDigits(doc.ocr.confidencePercent)}٪
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* OCR Extraction & Entities Inspector */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-5">
          {!activeDoc ? (
            <div className="py-16 text-center text-xs text-slate-500">
              یک سند را برای مشاهده متن استخراج‌شده OCR و موجودیت‌های حقوقی انتخاب کنید.
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 persian-nums">
                    <span className="font-bold text-[#1E40AF]">
                      {DOCUMENT_CATEGORY_LABELS[activeDoc.category]}
                    </span>
                    <span>·</span>
                    <span>پرونده {activeDocCase?.caseNumber ?? '—'}</span>
                    <span>·</span>
                    <span>بارگذاری {activeDoc.uploadedShamsi}</span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-[#0F294A]">{activeDoc.title}</h2>
                  <div className="mt-1 text-[11px] text-slate-400 persian-nums">
                    فایل محلی: {activeDoc.fileName} ({toPersianDigits(activeDoc.fileSizeKb)} کیلوبایت)
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    router.push(`/assistant?caseId=${activeDoc.caseId}&preset=strategy`)
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E40AF] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E3A8A] transition-colors shrink-0 whitespace-nowrap"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>تحلیل سند در دستیار هوشمند</span>
                </button>
              </div>

              {/* Extracted Structured Entities */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    طرفین و اشخاص استخراج‌شده
                  </div>
                  <div className="text-xs font-medium text-slate-800 leading-relaxed">
                    {activeDoc.ocr.extractedParties.join(' · ') || '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    تاریخ‌های کلیدی و مهلت‌ها
                  </div>
                  <div className="persian-nums text-xs font-medium text-slate-800 leading-relaxed">
                    {activeDoc.ocr.extractedDates.join(' · ') || '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    مبالغ و تعهدات مالی
                  </div>
                  <div className="persian-nums text-xs font-bold text-emerald-800 leading-relaxed">
                    {activeDoc.ocr.extractedAmounts.join(' · ') || 'فاقد مبلغ صریح'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    ارجاعات ثبتی و قانونی
                  </div>
                  <div className="text-xs font-medium text-slate-800 leading-relaxed">
                    {activeDoc.ocr.keyReferences.join(' · ') || '—'}
                  </div>
                </div>
              </div>

              {/* Full Extracted Persian Text */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-[#0F294A] flex items-center gap-1.5">
                    <ScanText className="h-4 w-4 text-violet-700" />
                    <span>متن کامل استخراج‌شده توسط موتور OCR فارسی</span>
                  </h3>
                  <span className="persian-nums text-[11px] font-bold text-emerald-700">
                    ضریب اطمینان: {toPersianDigits(activeDoc.ocr.confidencePercent)}٪
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 text-xs leading-loose text-slate-800 whitespace-pre-line">
                  {activeDoc.ocr.extractedText}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Upload + Instant OCR Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0F294A] flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-[#D4AF37]" />
                <span>بارگذاری سند و پردازش آنی OCR فارسی</span>
              </h2>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  عنوان سند *
                </label>
                <input
                  required
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="مثلاً: اظهارنامه رسمی مطالبه وجه التزام"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    پرونده مرتبط *
                  </label>
                  <select
                    required
                    value={docCaseId}
                    onChange={(e) => setDocCaseId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.caseNumber} — {c.title.slice(0, 32)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    دسته‌بندی سند
                  </label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="CONTRACT">قرارداد</option>
                    <option value="DEFENSE_BRIEF">لایحه دفاعیه</option>
                    <option value="PETITION">دادخواست</option>
                    <option value="COURT_RULING">رأی دادگاه / کارشناسی</option>
                    <option value="JUDICIAL_NOTICE">ابلاغیه قضایی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  انتخاب فایل اسکن‌شده (PDF / تصویر)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setDocFileName(file.name);
                      if (!docTitle) setDocTitle(file.name.replace(/\.[^.]+$/, ''));
                    }
                  }}
                  className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 file:me-3 file:rounded-lg file:border-0 file:bg-[#0F294A] file:px-3 file:py-1 file:text-xs file:font-bold file:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  متن نمونه سند برای تست دقیق‌تر OCR (اختیاری)
                </label>
                <textarea
                  rows={3}
                  value={rawTextHint}
                  onChange={(e) => setRawTextHint(e.target.value)}
                  placeholder="در صورت خالی بودن، موتور OCR بر اساس اطلاعات پرونده و دسته‌بندی، استخراج استاندارد انجام می‌دهد..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F294A] px-5 py-2 text-xs font-bold text-white hover:bg-[#163660]"
                >
                  بارگذاری و استخراج OCR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
