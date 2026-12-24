'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { ApprovalRequest } from '@/src/types/legal';
import {
  APPROVAL_STATUS_LABELS,
  RISK_LEVEL_LABELS,
  toPersianDigits,
} from '@/src/lib/format';

function ApprovalsWorkbench() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('id');

  const {
    approvals,
    auditLogs,
    currentUser,
    canApproveLegalActions,
    switchUser,
    approveMission,
    rejectMission,
  } = useLegalOffice();

  const [tab, setTab] = useState<'PENDING' | 'HISTORY' | 'AUDIT'>('PENDING');
  const [selectedId, setSelectedId] = useState<string>(
    requestedId ||
      approvals.find((a) => a.status === 'PENDING_LAWYER_APPROVAL')?.id ||
      approvals[0]?.id ||
      ''
  );

  const visibleList = useMemo(() => {
    if (tab === 'PENDING') {
      return approvals.filter((a) => a.status === 'PENDING_LAWYER_APPROVAL');
    }
    return approvals.filter((a) => a.status !== 'PENDING_LAWYER_APPROVAL');
  }, [approvals, tab]);

  const activeItem: ApprovalRequest | undefined = useMemo(() => {
    const exact = visibleList.find((a) => a.id === selectedId);
    return exact ?? visibleList[0];
  }, [selectedId, visibleList]);

  const [draftOverrides, setDraftOverrides] = useState<Record<string, string>>({});
  const [decisionNote, setDecisionNote] = useState<string>('');
  const [rejectionError, setRejectionError] = useState<string>('');

  const draftEditor = activeItem
    ? (draftOverrides[activeItem.id] ?? activeItem.editableDraft)
    : '';

  const pendingCount = approvals.filter(
    (a) => a.status === 'PENDING_LAWYER_APPROVAL'
  ).length;
  const processedCount = approvals.length - pendingCount;

  function handleSelectApproval(id: string) {
    setSelectedId(id);
    setDecisionNote('');
    setRejectionError('');
  }

  function handleApprove() {
    if (!activeItem) return;
    const ok = approveMission(activeItem.id, draftEditor, decisionNote);
    if (ok) {
      setDecisionNote('');
      setRejectionError('');
    }
  }

  function handleReject() {
    if (!activeItem) return;
    if (!decisionNote.trim()) {
      setRejectionError('ثبت علت رد یا دستور اصلاح برای بایگانی در گزارش ممیزی الزامی است.');
      return;
    }
    const ok = rejectMission(activeItem.id, draftEditor, decisionNote);
    if (ok) {
      setDecisionNote('');
      setRejectionError('');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            کارتابل تأییدیه‌های در انتظار وکیل (HITL)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            بررسی، ویرایش مستقیم پیش‌نویس اوراق قضایی و صدور مجوز نهایی اجرا به همراه ثبت کامل ممیزی (Audit Trail)
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200/80 p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('PENDING')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              tab === 'PENDING'
                ? 'bg-[#0F294A] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            در انتظار تأیید ({toPersianDigits(pendingCount)})
          </button>
          <button
            type="button"
            onClick={() => setTab('HISTORY')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              tab === 'HISTORY'
                ? 'bg-[#0F294A] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            تعیین تکلیف شده ({toPersianDigits(processedCount)})
          </button>
          <button
            type="button"
            onClick={() => setTab('AUDIT')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              tab === 'AUDIT'
                ? 'bg-[#0F294A] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            گزارش ممیزی ({toPersianDigits(auditLogs.length)})
          </button>
        </div>
      </div>

      {/* Role Lock Banner if non-managing lawyer */}
      {!canApproveLegalActions && tab !== 'AUDIT' && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                محدودیت سطح دسترسی فعال ({currentUser.fullName} — {currentUser.roleLabel})
              </div>
              <p className="mt-0.5 text-amber-900/90">
                شما می‌توانید پیش‌نویس‌ها و گام‌های عامل هوشمند را مشاهده کنید، اما تأیید یا رد نهایی اقدامات دارای اثر حقوقی منحصراً در اختیار وکیل پایه یک مدیر (سعید نقدی) است.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchUser('usr-saeed')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#163660] shrink-0 whitespace-nowrap"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#F6DC7A]" />
            <span>بازگشت به نقش وکیل سعید نقدی</span>
          </button>
        </div>
      )}

      {/* AUDIT TRAIL TAB */}
      {tab === 'AUDIT' ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F294A] flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#1E40AF]" />
              <span>تاریخچه تغییرناپذیر ممیزی اقدامات دفتر (Audit Trail)</span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F8FAFC] text-[11px] font-bold text-slate-500">
                  <th className="px-5 py-3 text-start">زمان شمسی</th>
                  <th className="px-4 py-3 text-start">اقدام‌کننده و نقش</th>
                  <th className="px-4 py-3 text-start">نوع رخداد</th>
                  <th className="px-5 py-3 text-start">شرح ممیزی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="persian-nums px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      {log.timestampShamsi}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{log.actorName}</div>
                      <div className="text-[11px] text-slate-500">{log.actorRoleLabel}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#1E40AF] whitespace-nowrap">
                      {log.actionCode}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 leading-relaxed">
                      {log.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* PENDING / HISTORY SPLIT WORKBENCH */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* Left Queue List */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 text-xs font-bold text-[#0F294A]">
              {tab === 'PENDING'
                ? `صف در انتظار بررسی (${toPersianDigits(visibleList.length)})`
                : `سوابق تصمیم‌گیری (${toPersianDigits(visibleList.length)})`}
            </div>

            {visibleList.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                {tab === 'PENDING'
                  ? 'تمامی مأموریت‌های در انتظار تأیید تعیین تکلیف شده‌اند.'
                  : 'هنوز موردی در تاریخچه ثبت نشده است.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {visibleList.map((item) => {
                  const selected = activeItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectApproval(item.id)}
                      className={`w-full px-5 py-4 text-start transition-colors ${
                        selected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] persian-nums">
                        <span className="font-bold text-[#1E40AF]">
                          پرونده {item.caseNumber}
                        </span>
                        <span
                          className={`font-bold ${
                            item.status === 'APPROVED'
                              ? 'text-emerald-700'
                              : item.status === 'REJECTED'
                              ? 'text-red-700'
                              : item.riskLevel === 'HIGH'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {item.status === 'PENDING_LAWYER_APPROVAL'
                            ? RISK_LEVEL_LABELS[item.riskLevel]
                            : APPROVAL_STATUS_LABELS[item.status]}
                        </span>
                      </div>
                      <div className="mt-1.5 text-xs font-bold text-slate-900 leading-snug">
                        {item.actionTitle}
                      </div>
                      <div className="mt-1.5 text-[11px] text-slate-500 persian-nums">
                        {item.targetGateway} · {item.submittedShamsi}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Inspection & Inline Edit Workbench */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-5">
            {!activeItem ? (
              <div className="py-16 text-center text-xs text-slate-500">
                یک مأموریت را از فهرست سمت راست برای بررسی و تصمیم‌گیری انتخاب کنید.
              </div>
            ) : (
              <>
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 persian-nums">
                    <span>
                      کلاسه {activeItem.caseNumber} · {activeItem.requestedBy}
                    </span>
                    <span className="font-bold text-[#0F294A]">
                      {APPROVAL_STATUS_LABELS[activeItem.status]}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-base font-bold text-[#0F294A]">
                    {activeItem.actionTitle}
                  </h2>
                  <p className="mt-2 rounded-xl bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-700">
                    <span className="font-bold text-slate-900">اثر حقوقی و درگاه مقصد ({activeItem.targetGateway}): </span>
                    {activeItem.impactSummary}
                  </p>
                </div>

                {/* Multi-step Agent Pipeline */}
                <div>
                  <h3 className="text-xs font-bold text-[#0F294A] mb-2.5">
                    مراحل اجراشده توسط عامل هوشمند
                  </h3>
                  <div className="space-y-2">
                    {activeItem.steps.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-start gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-xs"
                      >
                        {st.status === 'COMPLETED' ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                        ) : (
                          <Clock className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                        )}
                        <div>
                          <div className="font-bold text-slate-900">{st.label}</div>
                          <div className="mt-0.5 text-[11px] text-slate-600">{st.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Legal Citations */}
                {activeItem.legalCitations.length > 0 && (
                  <div className="text-xs text-slate-600">
                    <span className="font-bold text-[#0F294A]">مستندات قانونی استنادشده: </span>
                    {activeItem.legalCitations.join(' · ')}
                  </div>
                )}

                {/* Editable Legal Draft Box */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-[#0F294A]">
                      متن پیش‌نویس لایحه / اقدام (قابل ویرایش مستقیم توسط وکیل پیش از تأیید)
                    </label>
                    <span className="text-[11px] text-slate-500">
                      نسخه نهایی در گزارش ممیزی ذخیره می‌شود
                    </span>
                  </div>
                  <textarea
                    rows={10}
                    value={draftEditor}
                    onChange={(e) =>
                      setDraftOverrides((prev) => ({
                        ...prev,
                        [activeItem.id]: e.target.value,
                      }))
                    }
                    disabled={
                      activeItem.status !== 'PENDING_LAWYER_APPROVAL' || !canApproveLegalActions
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-4 text-xs leading-loose text-slate-800 focus:border-[#1E40AF] focus:outline-none disabled:bg-slate-50 disabled:text-slate-600"
                  />
                </div>

                {/* Decision Area */}
                {activeItem.status === 'PENDING_LAWYER_APPROVAL' ? (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        یادداشت تأیید یا علت رد / دستور اصلاح (در صورت رد الزامی است)
                      </label>
                      <input
                        type="text"
                        value={decisionNote}
                        onChange={(e) => {
                          setDecisionNote(e.target.value);
                          if (rejectionError) setRejectionError('');
                        }}
                        disabled={!canApproveLegalActions}
                        placeholder="مثلاً: بند ۲ اصلاح و نهایی شد؛ مجاز به ثبت در سامانه ثنا / یا علت بازگشت جهت بازنویسی..."
                        className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs focus:border-[#1E40AF] focus:outline-none disabled:bg-slate-50"
                      />
                      {rejectionError && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>{rejectionError}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={handleReject}
                        disabled={!canApproveLegalActions}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-800 hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>رد و ارجاع به اصلاح</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleApprove}
                        disabled={!canApproveLegalActions}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>تأیید نهایی با امضای وکیل و اجرا</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`rounded-xl border p-4 text-xs ${
                      activeItem.status === 'APPROVED'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-red-200 bg-red-50 text-red-950'
                    }`}
                  >
                    <div className="font-bold">
                      {activeItem.status === 'APPROVED'
                        ? `تأیید و اجراشده توسط ${activeItem.reviewerName}`
                        : `رد و ارجاع به اصلاح توسط ${activeItem.reviewerName}`}
                    </div>
                    <div className="mt-1 persian-nums text-[11px] opacity-80">
                      زمان ثبت تصمیم: {activeItem.decidedShamsi}
                    </div>
                    {activeItem.decisionNote && (
                      <p className="mt-2 leading-relaxed">
                        توضیح ثبت‌شده در ممیزی: {activeItem.decisionNote}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ApprovalsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">در حال بارگذاری کارتابل تأیید...</div>}>
      <ApprovalsWorkbench />
    </Suspense>
  );
}
