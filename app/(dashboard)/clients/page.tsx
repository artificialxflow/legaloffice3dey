'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  GlobeLock,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { Client, ClientCommunication, ClientType } from '@/src/types/legal';
import { CASE_STATUS_LABELS, toPersianDigits } from '@/src/lib/format';

export default function ClientsPage() {
  const { clients, cases, createClient, addClientCommunication } = useLegalOffice();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | ClientType>('ALL');
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id ?? '');
  const [modalOpen, setModalOpen] = useState(false);

  // New Client Form State
  const [fullName, setFullName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [clientType, setClientType] = useState<ClientType>('NATURAL');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // New Communication Log Form
  const [commChannel, setCommChannel] = useState<ClientCommunication['channel']>('تلفنی');
  const [commSummary, setCommSummary] = useState('');

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((cl) => {
      if (typeFilter !== 'ALL' && cl.clientType !== typeFilter) return false;
      if (!q) return true;
      return (
        cl.fullName.toLowerCase().includes(q) ||
        cl.nationalId.includes(q) ||
        cl.phone.includes(q)
      );
    });
  }, [clients, search, typeFilter]);

  const activeClient: Client | undefined =
    clients.find((c) => c.id === selectedClientId) ?? filteredClients[0];

  const activeClientCases = useMemo(
    () => (activeClient ? cases.filter((c) => c.clientId === activeClient.id) : []),
    [activeClient, cases]
  );

  function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !nationalId.trim() || !phone.trim()) return;
    const created = createClient({
      fullName,
      nationalId,
      clientType,
      phone,
      email,
      address,
      notes,
    });
    setSelectedClientId(created.id);
    setFullName('');
    setNationalId('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNotes('');
    setModalOpen(false);
  }

  function handleAddCommunication(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClient || !commSummary.trim()) return;
    addClientCommunication(activeClient.id, {
      dateShamsi: '۱۴۰۳/۰۹/۱۶',
      channel: commChannel,
      summary: commSummary.trim(),
    });
    setCommSummary('');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">مدیریت موکلان</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            پرونده الکترونیکی اختصاصی موکلان حقیقی و حقوقی، احراز هویت و سوابق ارتباطی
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
            <span>ثبت موکل جدید</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام، کد ملی یا شماره تماس..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pe-3 ps-9 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start">
          {(
            [
              { key: 'ALL', label: 'همه موکلان' },
              { key: 'NATURAL', label: 'اشخاص حقیقی' },
              { key: 'LEGAL', label: 'اشخاص حقوقی' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                typeFilter === tab.key
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Clients Table List */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F294A]">
              فهرست موکلان ({toPersianDigits(filteredClients.length)} پرونده فعال در نمایش)
            </span>
          </div>

          {filteredClients.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              موکلی مطابق با جستجوی شما یافت نشد.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredClients.map((cl) => {
                const count = cases.filter((c) => c.clientId === cl.id).length;
                const isSelected = activeClient?.id === cl.id;
                return (
                  <button
                    key={cl.id}
                    type="button"
                    onClick={() => setSelectedClientId(cl.id)}
                    className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          cl.clientType === 'LEGAL'
                            ? 'bg-[#0F294A]/10 text-[#0F294A]'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {cl.clientType === 'LEGAL' ? (
                          <Building2 className="h-5 w-5" />
                        ) : (
                          <User className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {cl.fullName}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 persian-nums">
                          <span>{cl.clientType === 'LEGAL' ? 'شخص حقوقی' : 'شخص حقیقی'}</span>
                          <span>·</span>
                          <span>شناسه: {cl.nationalId}</span>
                          <span>·</span>
                          <span>{cl.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-end persian-nums">
                      <div className="text-xs font-bold text-[#1E40AF]">
                        {toPersianDigits(count)} پرونده
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        ثبت {cl.registeredShamsi}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Client Electronic Dossier Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-5">
          {!activeClient ? (
            <div className="py-12 text-center text-xs text-slate-500">
              یک موکل را از فهرست انتخاب کنید تا پرونده الکترونیکی او نمایش داده شود.
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-4">
                <div className="text-xs text-slate-500">
                  پرونده الکترونیکی موکل ·{' '}
                  {activeClient.clientType === 'LEGAL' ? 'شخص حقوقی' : 'شخص حقیقی'}
                </div>
                <h2 className="mt-1 text-lg font-bold text-[#0F294A]">
                  {activeClient.fullName}
                </h2>
                <div className="mt-3 space-y-2 text-xs text-slate-600 persian-nums">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>تلفن تماس: {activeClient.phone}</span>
                  </div>
                  {activeClient.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span>پست الکترونیک: {activeClient.email}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span className="leading-relaxed">{activeClient.address}</span>
                  </div>
                </div>
                {activeClient.notes && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                    {activeClient.notes}
                  </p>
                )}
              </div>

              {/* Linked Cases */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold text-[#0F294A]">
                    پرونده‌های متصل ({toPersianDigits(activeClientCases.length)})
                  </h3>
                  <Link href="/cases" className="text-[11px] font-medium text-[#1E40AF] hover:underline">
                    مدیریت پرونده‌ها
                  </Link>
                </div>
                {activeClientCases.length === 0 ? (
                  <div className="text-xs text-slate-400">
                    هنوز پرونده‌ای برای این موکل ثبت نشده است.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                    {activeClientCases.map((c) => (
                      <div key={c.id} className="py-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{c.title}</span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 persian-nums">
                          کلاسه {c.caseNumber} · {CASE_STATUS_LABELS[c.status]} · {c.courtBranch}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Communication History */}
              <div>
                <h3 className="text-xs font-bold text-[#0F294A] mb-2.5">
                  سوابق ارتباطی و پیگیری‌ها
                </h3>
                <form onSubmit={handleAddCommunication} className="space-y-2 mb-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={commChannel}
                      onChange={(e) =>
                        setCommChannel(e.target.value as ClientCommunication['channel'])
                      }
                      className="h-9 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 text-xs text-slate-700 focus:border-[#1E40AF] focus:outline-none"
                    >
                      <option value="تلفنی">تماس تلفنی</option>
                      <option value="حضوری">جلسه حضوری</option>
                      <option value="پیام‌رسان امن">پیام‌رسان امن</option>
                      <option value="ابلاغیه رسمی">ابلاغیه رسمی</option>
                    </select>
                    <input
                      type="text"
                      value={commSummary}
                      onChange={(e) => setCommSummary(e.target.value)}
                      placeholder="ثبت خلاصه تماس یا مذاکره جدید..."
                      className="h-9 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#1E40AF] px-3 text-xs font-bold text-white hover:bg-[#1E3A8A] transition-colors shrink-0"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span>ثبت</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {activeClient.communications.length === 0 ? (
                    <div className="text-xs text-slate-400">
                      سابقه ارتباطی ثبت نشده است.
                    </div>
                  ) : (
                    activeClient.communications.map((com) => (
                      <div
                        key={com.id}
                        className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-500 persian-nums">
                          <span className="font-bold text-[#0F294A]">{com.channel}</span>
                          <span>{com.dateShamsi}</span>
                        </div>
                        <p className="mt-1 text-slate-700 leading-relaxed">{com.summary}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0F294A]">ثبت موکل جدید</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    نام و نام خانوادگی / عنوان شرکت *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثلاً: علیرضا فرهادی"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    نوع شخصیت موکل
                  </label>
                  <select
                    value={clientType}
                    onChange={(e) => setClientType(e.target.value as ClientType)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="NATURAL">شخص حقیقی</option>
                    <option value="LEGAL">شخص حقوقی (شرکت / مؤسسه)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    کد ملی / شناسه ملی *
                  </label>
                  <input
                    required
                    type="text"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    placeholder="۰۰۸۱۲۳۴۵۶۷"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    شماره تماس *
                  </label>
                  <input
                    required
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  نشانی پستی
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="تهران، ..."
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  یادداشت حقوقی و پیشینه پرونده
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="خلاصه نیاز حقوقی و اولویت‌های موکل..."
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
                  ذخیره در دفتر موکلان
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
