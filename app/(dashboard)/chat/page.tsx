'use client';

import React, { Suspense, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileText,
  Hash,
  Lock,
  MessageSquare,
  Paperclip,
  Pin,
  Plus,
  Reply,
  Search,
  Send,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { CalendarEventModal } from '@/src/components/CalendarEventModal';
import {
  ChatAttachment,
  ConversationType,
  OfficeChatMessage,
} from '@/src/types/legal';
import {
  CALENDAR_EVENT_LABELS,
  CALENDAR_PRIORITY_LABELS,
  CALENDAR_STATUS_LABELS,
  CONVERSATION_TYPE_LABELS,
  toPersianDigits,
} from '@/src/lib/format';
import { formatShamsiWithWeekday } from '@/src/lib/jalali';

function ChatWorkspace() {
  const searchParams = useSearchParams();
  const initialConvParam = searchParams.get('conversationId');

  const {
    users,
    currentUser,
    cases,
    documents,
    calendarEvents,
    chatConversations,
    officeChatMessages,
    sendOfficeMessage,
    createConversation,
    togglePinMessage,
    markConversationRead,
    addMemberToConversation,
    removeMemberFromConversation,
  } = useLegalOffice();

  const [typeFilter, setTypeFilter] = useState<'ALL' | ConversationType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConvId, setSelectedConvId] = useState<string>(
    initialConvParam && chatConversations.some((c) => c.id === initialConvParam)
      ? initialConvParam
      : chatConversations[1]?.id ?? chatConversations[0]?.id ?? ''
  );

  // Composer state
  const [draftText, setDraftText] = useState('');
  const [replyToMsg, setReplyToMsg] = useState<OfficeChatMessage | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modals
  const [newConvOpen, setNewConvOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [eventModalMsg, setEventModalMsg] = useState<OfficeChatMessage | null>(null);

  // New conversation form
  const [newConvType, setNewConvType] = useState<ConversationType>('GROUP');
  const [newConvTitle, setNewConvTitle] = useState('');
  const [newConvDesc, setNewConvDesc] = useState('');
  const [newConvCaseId, setNewConvCaseId] = useState('');
  const [newConvMembers, setNewConvMembers] = useState<string[]>(['usr-nima', 'usr-sara']);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chatConversations.filter((c) => {
      if (typeFilter !== 'ALL' && c.type !== typeFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.caseNumber?.includes(q) ?? false)
      );
    });
  }, [chatConversations, searchQuery, typeFilter]);

  const activeConversation = useMemo(
    () =>
      chatConversations.find((c) => c.id === selectedConvId) ??
      filteredConversations[0] ??
      chatConversations[0],
    [chatConversations, filteredConversations, selectedConvId]
  );

  const activeMessages = useMemo(
    () =>
      activeConversation
        ? officeChatMessages.filter((m) => m.conversationId === activeConversation.id)
        : [],
    [activeConversation, officeChatMessages]
  );

  const pinnedMessage = useMemo(
    () =>
      activeConversation?.pinnedMessageId
        ? activeMessages.find((m) => m.id === activeConversation.pinnedMessageId)
        : undefined,
    [activeConversation, activeMessages]
  );

  const canSendInActive = useMemo(() => {
    if (!activeConversation) return false;
    if (activeConversation.type !== 'CHANNEL') return true;
    const member = activeConversation.members.find((m) => m.userId === currentUser.id);
    return (
      currentUser.role === 'MANAGING_LAWYER' ||
      member?.role === 'OWNER' ||
      member?.role === 'ADMIN'
    );
  }, [activeConversation, currentUser]);

  function handleSelectConversation(id: string) {
    setSelectedConvId(id);
    setReplyToMsg(null);
    setPendingAttachments([]);
    setAttachMenuOpen(false);
    markConversationRead(id);
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConversation || !canSendInActive) return;
    if (!draftText.trim() && pendingAttachments.length === 0) return;

    const sent = sendOfficeMessage({
      conversationId: activeConversation.id,
      content: draftText,
      replyToId: replyToMsg?.id,
      attachments: pendingAttachments.length > 0 ? pendingAttachments : undefined,
    });
    if (sent) {
      setDraftText('');
      setReplyToMsg(null);
      setPendingAttachments([]);
      setAttachMenuOpen(false);
    }
  }

  function handleLocalFileAttach(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingAttachments((prev) => [
      ...prev,
      {
        id: `att-${Date.now()}`,
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        mimeType: file.type || 'application/octet-stream',
      },
    ]);
    setAttachMenuOpen(false);
    e.target.value = '';
  }

  function handleAttachOfficeDoc(docId: string) {
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;
    setPendingAttachments((prev) => [
      ...prev,
      {
        id: `att-doc-${Date.now()}`,
        name: doc.fileName,
        sizeKb: doc.fileSizeKb,
        mimeType: 'application/pdf',
        linkedDocumentId: doc.id,
      },
    ]);
    setAttachMenuOpen(false);
  }

  function handleCreateConversation(e: React.FormEvent) {
    e.preventDefault();
    if (!newConvTitle.trim()) return;
    const created = createConversation({
      type: newConvType,
      title: newConvTitle,
      description:
        newConvDesc ||
        (newConvType === 'CHANNEL'
          ? 'کانال اطلاع‌رسانی رسمی دفتر'
          : 'گروه هماهنگی داخلی دفتر'),
      caseId: newConvCaseId || undefined,
      memberUserIds: newConvMembers,
    });
    setSelectedConvId(created.id);
    setNewConvTitle('');
    setNewConvDesc('');
    setNewConvCaseId('');
    setNewConvOpen(false);
  }

  function getConversationIcon(type: ConversationType) {
    if (type === 'CHANNEL') return Hash;
    if (type === 'GROUP') return Users;
    return User;
  }

  function getLastMessagePreview(convId: string) {
    const list = officeChatMessages.filter((m) => m.conversationId === convId);
    const last = list[list.length - 1];
    if (!last) return 'هنوز پیامی ثبت نشده است.';
    return last.content;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">گفتگوها</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            پیام‌رسان داخلی دفتر (خصوصی، گروه و کانال) با اتصال دوطرفه مستقیم به تقویم اقدامات شمسی
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewConvOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 text-[#F6DC7A]" />
          <span>ساخت گروه یا کانال جدید</span>
        </button>
      </div>

      {/* Main Telegram-style Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200/80 bg-white overflow-hidden min-h-[640px] max-h-[calc(100dvh-200px)]">
        {/* Conversation List Pane */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-slate-200/80 flex flex-col bg-[#F8FAFC]/60 min-h-0">
          <div className="p-3.5 border-b border-slate-200/80 space-y-2.5 bg-white">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در گفتگوها یا شماره پرونده..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pe-3 ps-9 text-xs text-slate-800 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { key: 'ALL', label: 'همه' },
                  { key: 'DIRECT', label: 'خصوصی' },
                  { key: 'GROUP', label: 'گروه‌ها' },
                  { key: 'CHANNEL', label: 'کانال‌ها' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTypeFilter(tab.key)}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition-all whitespace-nowrap ${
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

          <div className="flex-1 overflow-y-auto zero-shift-scroll divide-y divide-slate-100">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                گفتگویی مطابق فیلتر یا جستجوی شما یافت نشد.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const Icon = getConversationIcon(conv.type);
                const selected = activeConversation?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`flex w-full items-start gap-3 p-3.5 text-start transition-colors ${
                      selected ? 'bg-[#EEF5FF]' : 'hover:bg-white'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        conv.type === 'CHANNEL'
                          ? 'bg-[#0F294A] text-[#F6DC7A]'
                          : conv.type === 'GROUP'
                          ? 'bg-[#1E40AF]/10 text-[#1E40AF]'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F294A] truncate">
                          {conv.title}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="persian-nums inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#1E40AF] px-1.5 text-[10px] font-bold text-white shrink-0">
                            {toPersianDigits(conv.unreadCount)}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                        {getLastMessagePreview(conv.id)}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400 persian-nums">
                        <span>{CONVERSATION_TYPE_LABELS[conv.type]}</span>
                        <span>·</span>
                        <span>{toPersianDigits(conv.members.length)} عضو</span>
                        {conv.caseNumber && (
                          <>
                            <span>·</span>
                            <span>پرونده {conv.caseNumber}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Conversation Pane */}
        <div className="lg:col-span-8 flex flex-col min-h-0 bg-[#F4F7FB]/50">
          {!activeConversation ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-500 space-y-2">
              <MessageSquare className="h-10 w-10 text-slate-300" />
              <div className="text-sm font-bold text-slate-700">
                یک گفتگو را از فهرست انتخاب کنید
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 py-3.5 shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#0F294A] truncate">
                      {activeConversation.title}
                    </h2>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {CONVERSATION_TYPE_LABELS[activeConversation.type]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 truncate persian-nums">
                    {toPersianDigits(activeConversation.members.length)} عضو ·{' '}
                    {activeConversation.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMembersOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors whitespace-nowrap"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>اعضا</span>
                  </button>
                </div>
              </div>

              {/* Pinned Message Banner */}
              {pinnedMessage && (
                <div className="flex items-center justify-between gap-3 border-b border-amber-200/70 bg-amber-50/90 px-4 py-2 text-xs shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <Pin className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    <span className="font-bold text-amber-950 shrink-0">پیام سنجاق‌شده:</span>
                    <span className="text-amber-900 truncate">{pinnedMessage.content}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      togglePinMessage(activeConversation.id, pinnedMessage.id)
                    }
                    className="text-[11px] font-bold text-amber-800 hover:underline shrink-0"
                  >
                    برداشتن سنجاق
                  </button>
                </div>
              )}

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto zero-shift-scroll p-4 space-y-3.5">
                {activeMessages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  const isPinned = activeConversation.pinnedMessageId === msg.id;
                  const repliedMsg = msg.replyToId
                    ? activeMessages.find((m) => m.id === msg.replyToId)
                    : undefined;

                  if (msg.messageType === 'SYSTEM') {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <div className="rounded-xl bg-slate-200/70 px-3.5 py-1.5 text-[11px] text-slate-600">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  // Interactive Bidirectional Calendar Event Card
                  if (msg.messageType === 'EVENT_CARD') {
                    const liveEvent = msg.linkedEventId
                      ? calendarEvents.find((ev) => ev.id === msg.linkedEventId)
                      : undefined;

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMine ? 'justify-start' : 'justify-end'}`}
                      >
                        <div className="w-full max-w-md rounded-2xl border border-[#1E40AF]/25 bg-white p-4 shadow-xs space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 font-bold text-[#1E40AF]">
                              <CalendarPlus className="h-3.5 w-3.5" />
                              <span>کارت رویداد تقویم</span>
                            </span>
                            {liveEvent ? (
                              <span
                                className={`inline-flex items-center gap-1 font-bold ${
                                  liveEvent.status === 'DONE'
                                    ? 'text-emerald-700'
                                    : liveEvent.status === 'CANCELLED'
                                    ? 'text-red-700'
                                    : 'text-[#0F294A]'
                                }`}
                              >
                                {liveEvent.status === 'DONE' && (
                                  <CheckCircle2 className="h-3 w-3" />
                                )}
                                {liveEvent.status === 'CANCELLED' && (
                                  <XCircle className="h-3 w-3" />
                                )}
                                {CALENDAR_STATUS_LABELS[liveEvent.status]}
                              </span>
                            ) : (
                              <span className="text-slate-400">حذف‌شده از تقویم</span>
                            )}
                          </div>

                          <div
                            className={`text-sm font-bold leading-snug ${
                              liveEvent?.status === 'CANCELLED'
                                ? 'text-slate-400 line-through'
                                : 'text-[#0F294A]'
                            }`}
                          >
                            {liveEvent ? liveEvent.title : msg.content}
                          </div>

                          {liveEvent && (
                            <div className="space-y-1 text-xs text-slate-600 persian-nums">
                              <div className="flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5 text-slate-400" />
                                <span>
                                  {formatShamsiWithWeekday(liveEvent.shamsiDate)} · ساعت{' '}
                                  {liveEvent.timeLabel}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {CALENDAR_EVENT_LABELS[liveEvent.eventType]} · اهمیت{' '}
                                {CALENDAR_PRIORITY_LABELS[liveEvent.priorityLevel]}
                                {liveEvent.caseNumber
                                  ? ` · پرونده ${liveEvent.caseNumber}`
                                  : ''}
                              </div>
                            </div>
                          )}

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {liveEvent && (
                                <Link
                                  href={`/calendar?eventId=${liveEvent.id}`}
                                  className="rounded-lg bg-[#0F294A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap"
                                >
                                  مشاهده در تقویم
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  togglePinMessage(activeConversation.id, msg.id)
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"
                              >
                                <Pin className="h-3 w-3" />
                                <span>{isPinned ? 'لغو سنجاق' : 'سنجاق'}</span>
                              </button>
                            </div>
                            <span className="persian-nums text-[10px] text-slate-400">
                              {msg.timestampShamsi}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Standard Message Bubble
                  return (
                    <div
                      key={msg.id}
                      className={`group flex flex-col ${
                        isMine ? 'items-start' : 'items-end'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl border p-3.5 space-y-2 ${
                          isMine
                            ? 'bg-[#0F294A] text-white border-[#0F294A]'
                            : 'bg-white text-slate-900 border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-[11px]">
                          <span
                            className={`font-bold ${
                              isMine ? 'text-[#F6DC7A]' : 'text-[#0F294A]'
                            }`}
                          >
                            {msg.senderName}
                          </span>
                          <span
                            className={`persian-nums text-[10px] ${
                              isMine ? 'text-blue-200' : 'text-slate-400'
                            }`}
                          >
                            {msg.timestampShamsi}
                          </span>
                        </div>

                        {repliedMsg && (
                          <div
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] border ${
                              isMine
                                ? 'bg-white/10 border-white/15 text-blue-100'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            <div className="font-bold text-[10px]">
                              پاسخ به {repliedMsg.senderName}
                            </div>
                            <div className="truncate">{repliedMsg.content}</div>
                          </div>
                        )}

                        <p className="text-xs leading-relaxed whitespace-pre-line">
                          {msg.content}
                        </p>

                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {msg.attachments.map((att) => (
                              <div
                                key={att.id}
                                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] ${
                                  isMine
                                    ? 'bg-white/10 text-white'
                                    : 'bg-[#F8FAFC] text-slate-700 border border-slate-200/70'
                                }`}
                              >
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate font-medium">{att.name}</span>
                                <span className="persian-nums text-[10px] opacity-75 ms-auto shrink-0">
                                  {toPersianDigits(att.sizeKb)} KB
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Action Bar on each message */}
                        <div
                          className={`flex flex-wrap items-center gap-2 pt-1.5 border-t text-[11px] ${
                            isMine ? 'border-white/15' : 'border-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setEventModalMsg(msg)}
                            className={`inline-flex items-center gap-1 font-bold hover:underline ${
                              isMine ? 'text-[#F6DC7A]' : 'text-[#1E40AF]'
                            }`}
                          >
                            <CalendarPlus className="h-3 w-3" />
                            <span>ثبت در تقویم</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyToMsg(msg)}
                            className={`inline-flex items-center gap-1 hover:underline ${
                              isMine ? 'text-blue-100' : 'text-slate-600'
                            }`}
                          >
                            <Reply className="h-3 w-3" />
                            <span>پاسخ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePinMessage(activeConversation.id, msg.id)}
                            className={`inline-flex items-center gap-1 hover:underline ${
                              isMine ? 'text-blue-100' : 'text-slate-600'
                            }`}
                          >
                            <Pin className="h-3 w-3" />
                            <span>{isPinned ? 'لغو سنجاق' : 'سنجاق'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Composer / Read-Only Channel Notice */}
              <div className="border-t border-slate-200/80 bg-white p-3.5 shrink-0">
                {!canSendInActive ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] py-3 px-4 text-xs text-slate-600">
                    <Lock className="h-4 w-4 text-slate-400" />
                    <span>
                      این گفتگو یک کانال رسمی یک‌طرفه است؛ ارسال پیام منحصراً در اختیار مدیر و ادمین‌ها است.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleSend} className="space-y-2.5">
                    {replyToMsg && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-[#EEF5FF] px-3 py-1.5 text-xs">
                        <div className="min-w-0">
                          <span className="font-bold text-[#0F294A]">
                            پاسخ به {replyToMsg.senderName}:
                          </span>{' '}
                          <span className="text-slate-600 truncate">
                            {replyToMsg.content.slice(0, 70)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReplyToMsg(null)}
                          className="text-slate-400 hover:text-slate-700"
                          aria-label="لغو پاسخ"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    {pendingAttachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {pendingAttachments.map((att) => (
                          <div
                            key={att.id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-slate-700"
                          >
                            <FileText className="h-3 w-3 text-[#1E40AF]" />
                            <span className="max-w-[160px] truncate">{att.name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingAttachments((prev) =>
                                  prev.filter((item) => item.id !== att.id)
                                )
                              }
                              className="text-slate-400 hover:text-red-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="relative flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleLocalFileAttach}
                      />
                      <button
                        type="button"
                        onClick={() => setAttachMenuOpen((o) => !o)}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors"
                        aria-label="پیوست فایل یا سند"
                      >
                        <Paperclip className="h-4 w-4" />
                      </button>

                      {attachMenuOpen && (
                        <div className="absolute bottom-12 start-0 z-30 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl space-y-1">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-bold text-[#0F294A] hover:bg-slate-50"
                          >
                            <Paperclip className="h-3.5 w-3.5 text-[#1E40AF]" />
                            <span>انتخاب فایل از دستگاه</span>
                          </button>
                          <div className="border-t border-slate-100 pt-1">
                            <div className="px-3 py-1 text-[10px] font-bold text-slate-400">
                              پیوست سریع از اسناد پرونده
                            </div>
                            {documents.slice(0, 3).map((doc) => (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() => handleAttachOfficeDoc(doc.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-start text-[11px] text-slate-700 hover:bg-slate-50"
                              >
                                <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{doc.title}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <input
                        type="text"
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        placeholder={
                          activeConversation.type === 'CHANNEL'
                            ? 'انتشار اطلاعیه در کانال...'
                            : 'پیام خود را بنویسید...'
                        }
                        className="h-10 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-slate-900 focus:border-[#1E40AF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15"
                      />

                      <button
                        type="submit"
                        disabled={!draftText.trim() && pendingAttachments.length === 0}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0F294A] px-4 text-xs font-bold text-white hover:bg-[#163660] disabled:opacity-50 transition-colors shrink-0 whitespace-nowrap"
                      >
                        <Send className="h-3.5 w-3.5 text-[#F6DC7A]" />
                        <span>ارسال</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create Group / Channel Modal */}
      {newConvOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0F294A]">ساخت گروه یا کانال جدید</h2>
              <button
                type="button"
                onClick={() => setNewConvOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateConversation} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { key: 'GROUP', label: 'گروه' },
                    { key: 'CHANNEL', label: 'کانال' },
                    { key: 'DIRECT', label: 'خصوصی' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setNewConvType(t.key)}
                    className={`rounded-lg py-1.5 text-xs font-bold ${
                      newConvType === t.key
                        ? 'bg-white text-[#0F294A] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  عنوان گفتگو *
                </label>
                <input
                  type="text"
                  required
                  value={newConvTitle}
                  onChange={(e) => setNewConvTitle(e.target.value)}
                  placeholder="مثلاً: گروه پرونده تجاری پارس‌نگار"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  توضیحات
                </label>
                <input
                  type="text"
                  value={newConvDesc}
                  onChange={(e) => setNewConvDesc(e.target.value)}
                  placeholder="هدف و موضوع گفتگو یا کانال..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                />
              </div>

              {newConvType === 'GROUP' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اتصال به پرونده (اختیاری)
                  </label>
                  <select
                    value={newConvCaseId}
                    onChange={(e) => setNewConvCaseId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs focus:outline-none"
                  >
                    <option value="">بدون اتصال به پرونده</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.caseNumber} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  اعضای اولیه
                </label>
                <div className="space-y-1.5">
                  {users
                    .filter((u) => u.id !== currentUser.id)
                    .map((u) => {
                      const checked = newConvMembers.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setNewConvMembers((prev) =>
                                checked
                                  ? prev.filter((id) => id !== u.id)
                                  : [...prev, u.id]
                              )
                            }
                          />
                          <span className="font-bold text-slate-900">{u.fullName}</span>
                          <span className="text-[11px] text-slate-500">{u.roleLabel}</span>
                        </label>
                      );
                    })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewConvOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F294A] px-5 py-2 text-xs font-bold text-white hover:bg-[#163660]"
                >
                  ایجاد گفتگو
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Members Modal */}
      {membersOpen && activeConversation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-[#0F294A]">
                مدیریت اعضای «{activeConversation.title}»
              </h2>
              <button
                type="button"
                onClick={() => setMembersOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              {activeConversation.members.map((m) => {
                const user = users.find((u) => u.id === m.userId);
                if (!user) return null;
                return (
                  <div
                    key={m.userId}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{user.fullName}</div>
                      <div className="text-[11px] text-slate-500">
                        {m.role === 'OWNER'
                          ? 'مالک'
                          : m.role === 'ADMIN'
                          ? 'ادمین'
                          : 'عضو'}{' '}
                        · {user.roleLabel}
                      </div>
                    </div>
                    {m.role !== 'OWNER' && (
                      <button
                        type="button"
                        onClick={() =>
                          removeMemberFromConversation(activeConversation.id, m.userId)
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="حذف عضو"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {users.some(
              (u) => !activeConversation.members.some((m) => m.userId === u.id)
            ) && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-700">افزودن عضو جدید:</div>
                {users
                  .filter(
                    (u) => !activeConversation.members.some((m) => m.userId === u.id)
                  )
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() =>
                        addMemberToConversation(activeConversation.id, u.id)
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs hover:border-[#1E40AF] hover:bg-[#EEF5FF]/50"
                    >
                      <span className="font-bold text-slate-800">{u.fullName}</span>
                      <span className="inline-flex items-center gap-1 text-[#1E40AF] font-bold">
                        <UserPlus className="h-3.5 w-3.5" />
                        افزودن
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bidirectional Chat -> Calendar Modal */}
      {eventModalMsg && activeConversation && (
        <CalendarEventModal
          key={`from-msg-${eventModalMsg.id}`}
          open={Boolean(eventModalMsg)}
          onClose={() => setEventModalMsg(null)}
          defaultTitle={eventModalMsg.content.slice(0, 72)}
          defaultNotes={`ثبت‌شده از گفتگو «${activeConversation.title}» (${eventModalMsg.senderName}): ${eventModalMsg.content}`}
          defaultCaseId={activeConversation.caseId}
          defaultConversationId={activeConversation.id}
          sourceMessageId={eventModalMsg.id}
        />
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          در حال بارگذاری گفتگوها...
        </div>
      }
    >
      <ChatWorkspace />
    </Suspense>
  );
}
