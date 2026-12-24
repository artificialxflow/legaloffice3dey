'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowUpLeft,
  BookOpen,
  Bot,
  FileText,
  Gavel,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { ApprovalRequest, CaseDomain } from '@/src/types/legal';
import { CASE_DOMAIN_LABELS, toPersianDigits } from '@/src/lib/format';

function AssistantWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCaseParam = searchParams.get('caseId');
  const presetParam = searchParams.get('preset');

  const {
    cases,
    clients,
    chatMessages,
    knowledgeBase,
    sendChatMessage,
    dispatchAgentMission,
  } = useLegalOffice();

  const [activeTab, setActiveTab] = useState<'CHAT' | 'KNOWLEDGE' | 'MISSION'>(
    presetParam === 'laws' ? 'KNOWLEDGE' : presetParam === 'sana' ? 'MISSION' : 'CHAT'
  );
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialCaseParam && cases.some((c) => c.id === initialCaseParam)
      ? initialCaseParam
      : cases[0]?.id ?? ''
  );
  const [promptInput, setPromptInput] = useState<string>(() => {
    if (presetParam === 'brief') return 'تولید پیش‌نویس لایحه دفاعیه کامل بر اساس مستندات OCR و قوانین مرتبط';
    if (presetParam === 'strategy') return 'تحلیل پرونده، نقاط قوت و ضعف و پیشنهاد استراتژی دفاعی برای جلسه آینده';
    return '';
  });

  // Knowledge base filter state
  const [lawSearch, setLawSearch] = useState('');
  const [lawDomain, setLawDomain] = useState<'ALL' | CaseDomain>('ALL');

  // Mission Builder State
  const [missionType, setMissionType] = useState<ApprovalRequest['missionType']>('SANA_FILING');
  const [missionTitle, setMissionTitle] = useState(
    'ثبت لایحه تکمیلی و مستندات پیوست در درگاه ثنا'
  );
  const [missionNotes, setMissionNotes] = useState(
    'استناد به مبایعه‌نامه و مواد ۲۱۹ و ۲۲۰ قانون مدنی جهت الزام به تنظیم سند رسمی و خسارت تأخیر.'
  );

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) ?? cases[0],
    [cases, selectedCaseId]
  );

  const selectedClient = useMemo(
    () => (selectedCase ? clients.find((cl) => cl.id === selectedCase.clientId) : undefined),
    [clients, selectedCase]
  );

  const filteredLaws = useMemo(() => {
    const q = lawSearch.trim().toLowerCase();
    return knowledgeBase.filter((item) => {
      if (lawDomain !== 'ALL' && item.domain !== lawDomain) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.articleNumber.toLowerCase().includes(q) ||
        item.sourceCode.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [knowledgeBase, lawDomain, lawSearch]);

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!promptInput.trim() || !selectedCase) return;
    sendChatMessage(selectedCase.id, promptInput);
    setPromptInput('');
  }

  function handleDispatchMission(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCase || !missionTitle.trim()) return;

    const gatewayMap: Record<ApprovalRequest['missionType'], string> = {
      SANA_FILING: 'درگاه الکترونیک سامانه ثنا (عدل‌ایران)',
      CLIENT_DISPATCH: 'ابلاغیه رسمی و پیام‌رسان امن موکل',
      CONTRACT_FINALIZE: 'بایگانی نهایی قرارداد و ارسال به موکل',
      REGISTRY_INQUIRY: 'درگاه استعلامات ثبتی و ثنا',
    };

    const draftBody = `ریاست محترم ${selectedCase.courtBranch}
با سلام و احترام

عطف به پرونده کلاسه ${selectedCase.caseNumber} به وکالت از ${selectedClient?.fullName ?? 'موکل پرونده'} با موضوع «${selectedCase.title}»، پیرو مأموریت اجرایی «${missionTitle.trim()}» معروض می‌دارد:

${missionNotes.trim()}

مستندات استخراج‌شده از بایگانی OCR و استنادات قانونی مرتبط ضمیمه این اوراق می‌باشد. تقاضای صدور دستور شایسته مورد استدعاست.

سعید نقدی — وکیل پایه یک دادگستری`;

    const created = dispatchAgentMission({
      caseId: selectedCase.id,
      actionTitle: `${missionTitle.trim()} (پرونده ${selectedCase.caseNumber})`,
      missionType,
      targetGateway: gatewayMap[missionType],
      impactSummary: `مأموریت چندمرحله‌ای برای پرونده ${selectedCase.caseNumber} آماده شد و به دلیل اثر حقوقی مستقیم، پیش از اجرا در کارتابل تأیید وکیل قفل گردید.`,
      draftText: draftBody,
      legalCitations: [
        'مواد ۲۱۹ و ۲۲۰ قانون مدنی',
        'مستندات OCR بایگانی پرونده',
      ],
      riskLevel: missionType === 'SANA_FILING' ? 'HIGH' : 'MEDIUM',
    });

    router.push(`/approvals?id=${created.id}`);
  }

  return (
    <div className="space-y-6">
      {/* Header + Case Context Binding */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            دستیار هوشمند حقوقی و عامل اجرایی
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            تحلیل پرونده، جست‌وجو در قوانین و آرای وحدت رویه، تولید پیش‌نویس لایحه و اجرای مأموریت تحت نظارت وکیل
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
              پرونده فعال در زمینه:
            </span>
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#0F294A] focus:outline-none max-w-[240px]"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber} — {c.title.slice(0, 30)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3">
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('CHAT')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'CHAT'
                ? 'bg-white text-[#0F294A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bot className="h-4 w-4 text-[#1E40AF]" />
            <span>گفت‌وگوی حقوقی و پیش‌نویس</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('KNOWLEDGE')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'KNOWLEDGE'
                ? 'bg-white text-[#0F294A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4 text-emerald-700" />
            <span>بانک قوانین و آرای وحدت رویه</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('MISSION')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'MISSION'
                ? 'bg-white text-[#0F294A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Workflow className="h-4 w-4 text-amber-600" />
            <span>اجرای مأموریت چندمرحله‌ای (HITL)</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-medium text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-1.5">
          <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
          <span>اقدامات ثنا و ارسال رسمی پیش از اجرا در کارتابل تأیید وکیل متوقف می‌شوند</span>
        </div>
      </div>

      {/* TAB 1: Interactive Legal Chat */}
      {activeTab === 'CHAT' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* Chat Thread & Input */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white flex flex-col min-h-[540px]">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <div className="text-xs font-bold text-[#0F294A]">
                گفت‌وگوی متصل به پرونده {selectedCase?.caseNumber} ({selectedCase?.title})
              </div>
              <span className="text-[11px] text-slate-500">
                {selectedCase ? CASE_DOMAIN_LABELS[selectedCase.domain] : ''}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[420px]">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'USER' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl p-4 text-xs leading-loose ${
                      msg.sender === 'USER'
                        ? 'bg-[#0F294A] text-white'
                        : 'bg-[#F8FAFC] border border-slate-200/80 text-slate-800'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.content}</div>
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 text-[11px] text-slate-500">
                        <span className="font-bold text-[#0F294A]">منابع استنادی: </span>
                        {msg.citations.join(' · ')}
                      </div>
                    )}
                    {msg.linkedApprovalId && (
                      <div className="mt-3">
                        <Link
                          href={`/approvals?id=${msg.linkedApprovalId}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-1.5 text-[11px] font-bold text-amber-950 hover:bg-amber-200/80 transition-colors"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>بررسی و ویرایش پیش‌نویس در کارتابل تأیید وکیل</span>
                          <ArrowUpLeft className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                    <div
                      className={`mt-2 text-[10px] persian-nums ${
                        msg.sender === 'USER' ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestampShamsi}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendChat}
              className="border-t border-slate-100 p-4 flex items-center gap-2.5"
            >
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="دستور حقوقی خود را بنویسید (مثلاً: تولید لایحه دفاعیه جهت ثبت در سامانه ثنا)..."
                className="h-11 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E40AF] px-5 text-xs font-bold text-white hover:bg-[#1E3A8A] transition-colors shrink-0"
              >
                <Send className="h-4 w-4" />
                <span>ارسال</span>
              </button>
            </form>
          </div>

          {/* Right Quick Actions & Case Context Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
              <h2 className="text-xs font-bold text-[#0F294A]">دستورات سریع حقوقی</h2>
              <button
                type="button"
                onClick={() =>
                  selectedCase &&
                  sendChatMessage(
                    selectedCase.id,
                    'تولید پیش‌نویس لایحه دفاعیه کامل جهت ثبت در سامانه ثنا با استناد به قوانین مرتبط'
                  )
                }
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-start text-xs font-medium text-slate-800 hover:border-[#1E40AF]/40 hover:bg-blue-50/50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#1E40AF]" />
                  <span>تولید لایحه دفاعیه (ارسال به تأیید)</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() =>
                  selectedCase &&
                  sendChatMessage(
                    selectedCase.id,
                    'تحلیل جامع پرونده، نقاط قوت، ریسک‌ها و پیشنهاد استراتژی دفاع در جلسه رسیدگی'
                  )
                }
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-start text-xs font-medium text-slate-800 hover:border-[#1E40AF]/40 hover:bg-blue-50/50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-[#D4AF37]" />
                  <span>تحلیل پرونده و پیشنهاد استراتژی</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() =>
                  selectedCase &&
                  sendChatMessage(
                    selectedCase.id,
                    'تدوین پیش‌نویس درخواست استعلام ثبتی و بانکی جهت ثبت در سامانه ثنا'
                  )
                }
                className="flex w-full items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 text-start text-xs font-medium text-amber-950 hover:bg-amber-50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-amber-700" />
                  <span>پیش‌نویس استعلام ثبتی (با تأیید وکیل)</span>
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 text-amber-600" />
              </button>
            </div>

            {selectedCase && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-2.5 text-xs">
                <div className="text-[11px] font-bold text-slate-500">خلاصه پرونده متصل</div>
                <div className="font-bold text-[#0F294A]">{selectedCase.title}</div>
                <div className="text-slate-600">موکل: {selectedClient?.fullName ?? '—'}</div>
                <div className="text-slate-600">مرجع: {selectedCase.courtBranch}</div>
                <p className="pt-2 border-t border-slate-100 text-[11px] leading-relaxed text-slate-600">
                  {selectedCase.summary}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Legal Knowledge Base & Supreme Court Unity Rulings */}
      {activeTab === 'KNOWLEDGE' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={lawSearch}
                onChange={(e) => setLawSearch(e.target.value)}
                placeholder="جستجو در مواد قانون مدنی، آیین دادرسی، چک، مجازات و آرای وحدت رویه..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pe-3 ps-9 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { key: 'ALL', label: 'همه منابع' },
                  { key: 'CIVIL', label: 'حقوقی' },
                  { key: 'REAL_ESTATE', label: 'ملکی' },
                  { key: 'COMMERCIAL', label: 'تجاری' },
                  { key: 'CRIMINAL', label: 'کیفری' },
                ] as const
              ).map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setLawDomain(d.key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    lawDomain === d.key
                      ? 'bg-white text-[#0F294A] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredLaws.map((law) => (
              <div
                key={law.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 persian-nums">
                    <span className="font-bold text-[#1E40AF]">
                      {law.sourceCode} · {law.articleNumber}
                    </span>
                    <span>مصوب {law.approvedYear}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#0F294A]">{law.title}</h3>
                  <p className="mt-2 text-xs leading-loose text-slate-700">{law.content}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    {CASE_DOMAIN_LABELS[law.domain]}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('CHAT');
                      setPromptInput(
                        `تولید لایحه با استناد صریح به ${law.articleNumber} ${law.sourceCode} (${law.title})`
                      );
                    }}
                    className="text-xs font-bold text-[#1E40AF] hover:underline"
                  >
                    استناد در پیش‌نویس لایحه
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Multi-Step AI Agent Mission Dispatcher (HITL) */}
      {activeTab === 'MISSION' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleDispatchMission}
            className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-[#0F294A]">
                تعریف و اجرای مأموریت عامل هوشمند حقوقی
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                عامل هوشمند اسناد پرونده را تحلیل، پیش‌نویس رسمی را آماده و بسته نهایی را در کارتابل تأیید وکیل قرار می‌دهد.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  نوع مأموریت اجرایی
                </label>
                <select
                  value={missionType}
                  onChange={(e) =>
                    setMissionType(e.target.value as ApprovalRequest['missionType'])
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                >
                  <option value="SANA_FILING">ثبت لایحه / دادخواست در سامانه ثنا</option>
                  <option value="CONTRACT_FINALIZE">نهایی‌سازی و ارسال قرارداد به موکل</option>
                  <option value="CLIENT_DISPATCH">ارسال ابلاغیه رسمی به موکل</option>
                  <option value="REGISTRY_INQUIRY">ثبت استعلام ثبتی / بانکی</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  پرونده هدف
                </label>
                <select
                  value={selectedCaseId}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} — {c.title.slice(0, 32)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                عنوان مأموریت *
              </label>
              <input
                required
                type="text"
                value={missionTitle}
                onChange={(e) => setMissionTitle(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                محورهای استدلال حقوقی و دستورالعمل به عامل هوشمند
              </label>
              <textarea
                rows={4}
                value={missionNotes}
                onChange={(e) => setMissionNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors"
              >
                <Workflow className="h-4 w-4 text-[#F6DC7A]" />
                <span>تولید پیش‌نویس و ارسال به کارتابل تأیید وکیل</span>
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F294A]">زنجیره اجرای امن مأموریت (HITL)</h3>
            <div className="space-y-3 text-xs">
              {[
                {
                  step: '۱',
                  title: 'تحلیل پرونده و استخراج اسناد OCR',
                  desc: 'کلیه اسناد پیوست پرونده به‌طور خودکار توسط عامل هوشمند خوانده و راستی‌آزمایی می‌شوند.',
                },
                {
                  step: '۲',
                  title: 'انطباق با بانک قوانین و آرای وحدت رویه',
                  desc: 'مواد قانونی معتبر و آرای وحدت رویه مرتبط در متن پیش‌نویس جایگذاری می‌شوند.',
                },
                {
                  step: '۳',
                  title: 'توقف الزامی در کارتابل تأیید وکیل',
                  desc: 'پیش‌نویس در وضعیت PENDING_LAWYER_APPROVAL قرار گرفته و تا امضای جناب آقای سعید نقدی ارسال نمی‌شود.',
                },
                {
                  step: '۴',
                  title: 'ثبت تغییرناپذیر در گزارش ممیزی (AuditLog)',
                  desc: 'متن ویرایش‌شده، زمان شمسی و تصمیم نهایی وکیل به‌طور کامل بایگانی می‌گردد.',
                },
              ].map((row) => (
                <div
                  key={row.step}
                  className="flex items-start gap-3 rounded-xl bg-[#F8FAFC] p-3.5"
                >
                  <span className="persian-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0F294A] text-[11px] font-bold text-[#F6DC7A]">
                    {toPersianDigits(row.step)}
                  </span>
                  <div>
                    <div className="font-bold text-slate-900">{row.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{row.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">در حال بارگذاری دستیار هوشمند...</div>}>
      <AssistantWorkspace />
    </Suspense>
  );
}
