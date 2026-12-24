'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdliranSyncJob,
  ApprovalRequest,
  ApprovalRiskLevel,
  AuditLogEntry,
  CalendarEvent,
  CalendarEventPriority,
  CalendarEventSource,
  CalendarEventStatus,
  CalendarEventType,
  CaseDocument,
  CaseDomain,
  CaseStatus,
  ChatAttachment,
  ChatConversation,
  ChatMessage,
  Client,
  ClientCommunication,
  ClientType,
  ConversationType,
  DocumentCategory,
  EventReminder,
  IntegrationItem,
  LegalCase,
  LegalKnowledgeArticle,
  OfficeChatMessage,
  OfficeGovernancePolicy,
  OfficeUser,
  RecentActivityItem,
  ReminderChannel,
} from '@/src/types/legal';
import {
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CASES,
  INITIAL_CHAT_CONVERSATIONS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_GOVERNANCE_POLICY,
  INITIAL_INTEGRATIONS,
  INITIAL_KNOWLEDGE_BASE,
  INITIAL_OFFICE_CHAT_MESSAGES,
  INITIAL_RECENT_ACTIVITIES,
  OFFICE_USERS,
} from '@/src/data/seed';
import {
  CALENDAR_PRIORITY_LABELS,
  CALENDAR_STATUS_LABELS,
  CASE_DOMAIN_LABELS,
  CONVERSATION_TYPE_LABELS,
  DOCUMENT_CATEGORY_LABELS,
  getNowShamsiTimestamp,
  toPersianDigits,
} from '@/src/lib/format';
import {
  addDaysFromTodayKey,
  formatShamsiReadable,
  normalizeShamsiKey,
} from '@/src/lib/jalali';

const STORAGE_KEY = 'saeed_naghdi_legal_office_v2';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'warning' | 'info';
}

export interface CreateClientInput {
  fullName: string;
  nationalId: string;
  clientType: ClientType;
  phone: string;
  email?: string;
  address: string;
  notes: string;
}

export interface CreateCaseInput {
  caseNumber: string;
  title: string;
  domain: CaseDomain;
  courtBranch: string;
  opposingParty: string;
  claimAmountRial?: number;
  summary: string;
  nextHearingShamsi?: string;
  clientId: string;
  assigneeName: string;
}

export interface UploadDocumentInput {
  caseId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeKb: number;
  rawTextHint?: string;
}

export interface DispatchMissionInput {
  caseId: string;
  actionTitle: string;
  missionType: ApprovalRequest['missionType'];
  targetGateway: string;
  impactSummary: string;
  draftText: string;
  legalCitations: string[];
  riskLevel: ApprovalRiskLevel;
}

export interface ReminderInput {
  offsetMinutes: number;
  channel: ReminderChannel;
}

export interface CreateCalendarEventInput {
  caseId?: string;
  clientId?: string;
  title: string;
  eventType: CalendarEventType;
  source?: CalendarEventSource;
  shamsiDate: string;
  timeLabel: string;
  location: string;
  priorityLevel?: CalendarEventPriority;
  priority?: CalendarEvent['priority'];
  notes: string;
  externalRef?: string;
  reminders?: ReminderInput[];
  sourceMessageId?: string;
  linkedConversationId?: string;
}

export interface UpdateCalendarEventInput extends Partial<CreateCalendarEventInput> {
  status?: CalendarEventStatus;
}

export interface CreateConversationInput {
  type: ConversationType;
  title: string;
  description: string;
  caseId?: string;
  memberUserIds: string[];
}

export interface AdliranImportApplyPayload {
  job: AdliranSyncJob;
  acceptedClients: Array<{
    fullName: string;
    nationalId: string;
    clientType: 'NATURAL' | 'LEGAL';
    phone: string;
    address: string;
    contractNumber: string;
  }>;
  acceptedCases: Array<{
    contractNumber: string;
    title: string;
    courtBranch: string;
    opposingParty: string;
    domain: CaseDomain;
    clientNationalId: string;
  }>;
  acceptedNotices: Array<{
    noticeNumber: string;
    title: string;
    shamsiDate: string;
    timeLabel: string;
    location: string;
    notes: string;
    contractNumber: string;
    clientNationalId: string;
  }>;
}

interface LegalOfficeContextValue {
  users: OfficeUser[];
  currentUser: OfficeUser;
  switchUser: (userId: string) => void;
  canApproveLegalActions: boolean;

  clients: Client[];
  cases: LegalCase[];
  documents: CaseDocument[];
  approvals: ApprovalRequest[];
  knowledgeBase: LegalKnowledgeArticle[];
  calendarEvents: CalendarEvent[];
  auditLogs: AuditLogEntry[];
  recentActivities: RecentActivityItem[];
  chatMessages: ChatMessage[];
  chatConversations: ChatConversation[];
  officeChatMessages: OfficeChatMessage[];
  adliranSyncJobs: AdliranSyncJob[];
  integrations: IntegrationItem[];
  governancePolicy: OfficeGovernancePolicy;

  toast: ToastNotice | null;
  dismissToast: () => void;
  notify: (message: string, tone?: ToastNotice['tone']) => void;

  kpiStats: {
    activeCasesCount: number;
    clientsCount: number;
    documentsCount: number;
    pendingApprovalsCount: number;
    unreadChatCount: number;
    caseBreakdown: {
      inProgress: number;
      closed: number;
      actionRequired: number;
      inProgressPct: number;
      closedPct: number;
      actionRequiredPct: number;
    };
  };

  createClient: (input: CreateClientInput) => Client;
  addClientCommunication: (
    clientId: string,
    comm: Omit<ClientCommunication, 'id'>
  ) => void;
  createCase: (input: CreateCaseInput) => LegalCase;
  updateCaseStatus: (caseId: string, status: CaseStatus) => void;
  uploadAndOcrDocument: (input: UploadDocumentInput) => CaseDocument;
  sendChatMessage: (caseId: string, prompt: string) => void;
  dispatchAgentMission: (input: DispatchMissionInput) => ApprovalRequest;
  approveMission: (approvalId: string, editedDraft: string, note: string) => boolean;
  rejectMission: (approvalId: string, editedDraft: string, reason: string) => boolean;

  // Enhanced Calendar
  createCalendarEvent: (input: CreateCalendarEventInput) => CalendarEvent;
  updateCalendarEvent: (eventId: string, patch: UpdateCalendarEventInput) => void;
  setCalendarEventStatus: (eventId: string, status: CalendarEventStatus) => void;
  deleteCalendarEvent: (eventId: string) => void;

  // Internal Telegram-like Chat
  sendOfficeMessage: (input: {
    conversationId: string;
    content: string;
    replyToId?: string;
    attachments?: ChatAttachment[];
  }) => OfficeChatMessage | null;
  createConversation: (input: CreateConversationInput) => ChatConversation;
  togglePinMessage: (conversationId: string, messageId: string) => void;
  markConversationRead: (conversationId: string) => void;
  addMemberToConversation: (conversationId: string, userId: string) => void;
  removeMemberFromConversation: (conversationId: string, userId: string) => void;

  // Adliran Sync
  applyAdliranImportResult: (payload: AdliranImportApplyPayload) => void;

  toggleIntegration: (integrationId: string) => void;
  updateGovernancePolicy: (patch: Partial<OfficeGovernancePolicy>) => void;
}

const LegalOfficeContext = createContext<LegalOfficeContextValue | null>(null);

function priorityLevelToLabel(level: CalendarEventPriority): CalendarEvent['priority'] {
  switch (level) {
    case 'URGENT':
      return 'فوری';
    case 'IMPORTANT':
      return 'مهم';
    case 'LOW':
      return 'کم‌اهمیت';
    default:
      return 'عادی';
  }
}

function labelToPriorityLevel(label?: CalendarEvent['priority']): CalendarEventPriority {
  if (label === 'فوری') return 'URGENT';
  if (label === 'بالا' || label === 'مهم') return 'IMPORTANT';
  if (label === 'کم‌اهمیت') return 'LOW';
  return 'NORMAL';
}

function normalizeAsciiDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/\s+/g, '');
}

export function LegalOfficeProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<OfficeUser>(OFFICE_USERS[0]);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [cases, setCases] = useState<LegalCase[]>(INITIAL_CASES);
  const [documents, setDocuments] = useState<CaseDocument[]>(INITIAL_DOCUMENTS);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(INITIAL_APPROVALS);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [recentActivities, setRecentActivities] =
    useState<RecentActivityItem[]>(INITIAL_RECENT_ACTIVITIES);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [chatConversations, setChatConversations] = useState<ChatConversation[]>(
    INITIAL_CHAT_CONVERSATIONS
  );
  const [officeChatMessages, setOfficeChatMessages] = useState<OfficeChatMessage[]>(
    INITIAL_OFFICE_CHAT_MESSAGES
  );
  const [adliranSyncJobs, setAdliranSyncJobs] = useState<AdliranSyncJob[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [governancePolicy, setGovernancePolicy] = useState<OfficeGovernancePolicy>(
    INITIAL_GOVERNANCE_POLICY
  );
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state asynchronously after mount to avoid SSR hydration mismatch and cascading sync renders
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<{
            clients: Client[];
            cases: LegalCase[];
            calendarEvents: CalendarEvent[];
            chatConversations: ChatConversation[];
            officeChatMessages: OfficeChatMessage[];
            adliranSyncJobs: AdliranSyncJob[];
          }>;
          if (Array.isArray(parsed.clients) && parsed.clients.length > 0) {
            setClients(parsed.clients);
          }
          if (Array.isArray(parsed.cases) && parsed.cases.length > 0) {
            setCases(parsed.cases);
          }
          if (Array.isArray(parsed.calendarEvents) && parsed.calendarEvents.length > 0) {
            setCalendarEvents(parsed.calendarEvents);
          }
          if (Array.isArray(parsed.chatConversations) && parsed.chatConversations.length > 0) {
            setChatConversations(parsed.chatConversations);
          }
          if (Array.isArray(parsed.officeChatMessages) && parsed.officeChatMessages.length > 0) {
            setOfficeChatMessages(parsed.officeChatMessages);
          }
          if (Array.isArray(parsed.adliranSyncJobs)) {
            setAdliranSyncJobs(parsed.adliranSyncJobs);
          }
        }
      } catch {
        // Ignore corrupt localStorage silently
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          clients,
          cases,
          calendarEvents,
          chatConversations,
          officeChatMessages,
          adliranSyncJobs,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    adliranSyncJobs,
    calendarEvents,
    cases,
    chatConversations,
    clients,
    hydrated,
    officeChatMessages,
  ]);

  const canApproveLegalActions = currentUser.role === 'MANAGING_LAWYER';

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, message, tone });
  }, []);

  const pushAudit = useCallback(
    (
      actor: OfficeUser,
      actionCode: string,
      targetEntity: string,
      targetId: string,
      summary: string
    ) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        actorName: actor.fullName,
        actorRole: actor.role,
        actorRoleLabel: actor.roleLabel,
        actionCode,
        targetEntity,
        targetId,
        summary,
        timestampShamsi: getNowShamsiTimestamp(),
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    []
  );

  const pushActivity = useCallback(
    (title: string, type: RecentActivityItem['type'], relatedRoute: string) => {
      const item: RecentActivityItem = {
        id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title,
        timeAgo: 'لحظاتی پیش',
        type,
        relatedRoute,
      };
      setRecentActivities((prev) => [item, ...prev.slice(0, 7)]);
    },
    []
  );

  const switchUser = useCallback(
    (userId: string) => {
      const found = OFFICE_USERS.find((u) => u.id === userId);
      if (!found) return;
      setCurrentUser(found);
      notify(`نقش کاربری فعال به «${found.fullName} — ${found.roleLabel}» تغییر یافت.`, 'info');
    },
    [notify]
  );

  const createClient = useCallback(
    (input: CreateClientInput): Client => {
      const todayKey = toPersianDigits(addDaysFromTodayKey(0));
      const newClient: Client = {
        id: `cli-${Date.now()}`,
        fullName: input.fullName.trim(),
        nationalId: toPersianDigits(input.nationalId.trim()),
        clientType: input.clientType,
        phone: toPersianDigits(input.phone.trim()),
        email: input.email?.trim() || undefined,
        address: input.address.trim() || 'تهران',
        notes: input.notes.trim(),
        registeredShamsi: todayKey,
        communications: [
          {
            id: `com-${Date.now()}`,
            dateShamsi: todayKey,
            channel: 'حضوری',
            summary: 'تشکیل پرونده الکترونیکی موکل در سامانه دفتر وکالت.',
          },
        ],
      };

      setClients((prev) => [newClient, ...prev]);
      pushActivity(`ایجاد موکل جدید: ${newClient.fullName}`, 'CLIENT', '/clients');
      pushAudit(
        currentUser,
        'CLIENT_CREATED',
        'Client',
        newClient.id,
        `ثبت پرونده الکترونیکی موکل «${newClient.fullName}» با شناسه ${newClient.nationalId}.`
      );
      notify(`موکل «${newClient.fullName}» با موفقیت ثبت شد.`);
      return newClient;
    },
    [currentUser, notify, pushActivity, pushAudit]
  );

  const addClientCommunication = useCallback(
    (clientId: string, comm: Omit<ClientCommunication, 'id'>) => {
      const newComm: ClientCommunication = {
        ...comm,
        id: `com-${Date.now()}`,
      };
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, communications: [newComm, ...c.communications] }
            : c
        )
      );
      notify('سابقه ارتباطی موکل در پرونده الکترونیکی ثبت شد.');
    },
    [notify]
  );

  const createCase = useCallback(
    (input: CreateCaseInput): LegalCase => {
      const formattedNumber = toPersianDigits(
        input.caseNumber.trim() || `1405${Math.floor(1000 + Math.random() * 8999)}`
      );
      const newCase: LegalCase = {
        id: `case-${Date.now()}`,
        caseNumber: formattedNumber,
        title: input.title.trim(),
        domain: input.domain,
        status: 'IN_PROGRESS',
        courtBranch: input.courtBranch.trim(),
        opposingParty: input.opposingParty.trim(),
        claimAmountRial: input.claimAmountRial,
        summary: input.summary.trim(),
        filedShamsi: toPersianDigits(addDaysFromTodayKey(0)),
        nextHearingShamsi: input.nextHearingShamsi
          ? toPersianDigits(input.nextHearingShamsi.trim())
          : undefined,
        clientId: input.clientId,
        assigneeName: input.assigneeName || currentUser.fullName,
      };

      setCases((prev) => [newCase, ...prev]);
      pushActivity(`تشکیل پرونده جدید ${newCase.caseNumber}: ${newCase.title}`, 'ASSIGNMENT', '/cases');
      pushAudit(
        currentUser,
        'CASE_CREATED',
        'LegalCase',
        newCase.id,
        `ثبت پرونده کلاسه ${newCase.caseNumber} در حوزه ${CASE_DOMAIN_LABELS[newCase.domain]}.`
      );
      notify(`پرونده کلاسه ${newCase.caseNumber} ایجاد شد.`);
      return newCase;
    },
    [currentUser, notify, pushActivity, pushAudit]
  );

  const updateCaseStatus = useCallback(
    (caseId: string, status: CaseStatus) => {
      const target = cases.find((c) => c.id === caseId);
      setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, status } : c)));
      if (target) {
        pushAudit(
          currentUser,
          'CASE_STATUS_UPDATED',
          'LegalCase',
          caseId,
          `تغییر وضعیت پرونده کلاسه ${target.caseNumber} به وضعیت جدید.`
        );
      }
      notify('وضعیت پرونده با موفقیت به‌روزرسانی شد.');
    },
    [cases, currentUser, notify, pushAudit]
  );

  const uploadAndOcrDocument = useCallback(
    (input: UploadDocumentInput): CaseDocument => {
      const targetCase = cases.find((c) => c.id === input.caseId);
      const targetClient = targetCase
        ? clients.find((cl) => cl.id === targetCase.clientId)
        : undefined;
      const todayDisplay = toPersianDigits(addDaysFromTodayKey(0));

      const extractedText =
        input.rawTextHint && input.rawTextHint.trim().length > 15
          ? input.rawTextHint.trim()
          : `خروجی موتور OCR فارسی برای سند «${input.title}» (${DOCUMENT_CATEGORY_LABELS[input.category]}) — متصل به پرونده کلاسه ${targetCase?.caseNumber ?? 'ثبت‌نشده'}. طرفین شناسایی‌شده: ${targetClient?.fullName ?? 'موکل پرونده'} و ${targetCase?.opposingParty ?? 'طرف مقابل'}. مرجع رسیدگی: ${targetCase?.courtBranch ?? 'شعبه حقوقی تهران'}. تاریخ ثبت در بایگانی دیجیتال دفتر: ${todayDisplay}.`;

      const newDoc: CaseDocument = {
        id: `doc-${Date.now()}`,
        caseId: input.caseId,
        title: input.title.trim(),
        category: input.category,
        fileName: input.fileName.trim() || 'uploaded_legal_doc.pdf',
        fileSizeKb: input.fileSizeKb || 640,
        uploadedShamsi: todayDisplay,
        ocrStatus: 'COMPLETED',
        ocr: {
          extractedText,
          confidencePercent: 98.6,
          extractedParties: [
            targetClient?.fullName ?? 'موکل پرونده',
            targetCase?.opposingParty ?? 'طرف مقابل',
          ],
          extractedDates: [
            todayDisplay,
            ...(targetCase?.nextHearingShamsi ? [targetCase.nextHearingShamsi] : []),
          ],
          extractedAmounts: targetCase?.claimAmountRial
            ? [`${toPersianDigits(targetCase.claimAmountRial.toLocaleString('en-US'))} ریال`]
            : ['فاقد رقم مالی صریح'],
          keyReferences: [
            `پرونده ${targetCase?.caseNumber ?? 'جاری'}`,
            DOCUMENT_CATEGORY_LABELS[input.category],
            'استخراج خودکار OCR فارسی',
          ],
        },
      };

      setDocuments((prev) => [newDoc, ...prev]);
      pushActivity(
        `ثبت سند و اجرای OCR در پرونده ${targetCase?.caseNumber ?? ''}`,
        'DOCUMENT',
        '/documents'
      );
      pushAudit(
        currentUser,
        'DOCUMENT_OCR_COMPLETED',
        'CaseDocument',
        newDoc.id,
        `بارگذاری سند «${newDoc.title}» و استخراج خودکار متن فارسی با دقت ۹۸.۶٪.`
      );
      notify(`سند «${newDoc.title}» بارگذاری و پردازش OCR با موفقیت انجام شد.`);
      return newDoc;
    },
    [cases, clients, currentUser, notify, pushActivity, pushAudit]
  );

  const dispatchAgentMission = useCallback(
    (input: DispatchMissionInput): ApprovalRequest => {
      const targetCase = cases.find((c) => c.id === input.caseId);
      const id = `apr-${Date.now()}`;
      const missionId = `mis-${Date.now()}`;

      const newRequest: ApprovalRequest = {
        id,
        missionId,
        caseId: input.caseId,
        caseNumber: targetCase?.caseNumber ?? '۱۴۰۳۰۷۵۴',
        caseTitle: targetCase?.title ?? 'پرونده حقوقی',
        actionTitle: input.actionTitle,
        missionType: input.missionType,
        targetGateway: input.targetGateway,
        requestedBy: `دستیار هوشمند حقوقی (به درخواست ${currentUser.fullName})`,
        impactSummary: input.impactSummary,
        editableDraft: input.draftText,
        legalCitations: input.legalCitations,
        steps: [
          {
            id: `st-${Date.now()}-1`,
            label: `تحلیل اسناد و داده‌های پرونده ${targetCase?.caseNumber ?? ''}`,
            status: 'COMPLETED',
            detail: 'اطلاعات موکل، خواسته، مرجع رسیدگی و مستندات OCR تطبیق داده شد.',
          },
          {
            id: `st-${Date.now()}-2`,
            label: 'استخراج مواد قانونی و آرای وحدت رویه مرتبط',
            status: 'COMPLETED',
            detail: `${toPersianDigits(input.legalCitations.length)} منبع قانونی معتبر در پیش‌نویس درج گردید.`,
          },
          {
            id: `st-${Date.now()}-3`,
            label: 'ارسال به کارتابل تأیید نهایی وکیل (قفل HITL)',
            status: 'AWAITING_APPROVAL',
            detail: `متوقف تا زمان بازبینی، ویرایش احتمالی و امضای تأیید جناب آقای سعید نقدی جهت ارسال به ${input.targetGateway}.`,
          },
        ],
        riskLevel: input.riskLevel,
        status: 'PENDING_LAWYER_APPROVAL',
        submittedShamsi: getNowShamsiTimestamp(),
      };

      setApprovals((prev) => [newRequest, ...prev]);
      pushActivity(
        `مأموریت جدید در انتظار تأیید: ${input.actionTitle}`,
        'MISSION',
        '/approvals'
      );
      pushAudit(
        currentUser,
        'AI_MISSION_QUEUED',
        'ApprovalRequest',
        newRequest.id,
        `ایجاد مأموریت هوشمند «${input.actionTitle}» برای پرونده ${newRequest.caseNumber} و ارسال به صف تأیید وکیل.`
      );
      notify(
        'مأموریت آماده شد و مطابق قاعده نظارت وکیل (HITL) به «تأییدیه‌های در انتظار» ارسال گردید.',
        'warning'
      );
      return newRequest;
    },
    [cases, currentUser, notify, pushActivity, pushAudit]
  );

  const sendChatMessage = useCallback(
    (caseId: string, prompt: string) => {
      const cleanPrompt = prompt.trim();
      if (!cleanPrompt) return;

      const selectedCase = cases.find((c) => c.id === caseId) ?? cases[0];
      const client = clients.find((cl) => cl.id === selectedCase.clientId);
      const caseDocs = documents.filter((d) => d.caseId === selectedCase.id);

      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        sender: 'USER',
        content: cleanPrompt,
        timestampShamsi: getNowShamsiTimestamp(),
      };

      const matchingLaws = INITIAL_KNOWLEDGE_BASE.filter(
        (law) =>
          law.domain === selectedCase.domain ||
          law.keywords.some((kw) => cleanPrompt.includes(kw))
      ).slice(0, 3);

      const citations = matchingLaws.map((l) => `${l.sourceCode} — ${l.articleNumber}`);

      const isDraftOrSanaRequest =
        cleanPrompt.includes('لایحه') ||
        cleanPrompt.includes('دادخواست') ||
        cleanPrompt.includes('ثنا') ||
        cleanPrompt.includes('قرارداد') ||
        cleanPrompt.includes('استعلام');

      let linkedApprovalId: string | undefined;
      let assistantText = '';

      if (isDraftOrSanaRequest) {
        const draftBody = `ریاست محترم ${selectedCase.courtBranch}
با سلام و احترام

عطف به پرونده کلاسه ${selectedCase.caseNumber} به وکالت از ${client?.fullName ?? 'موکل'} در برابر ${selectedCase.opposingParty} با موضوع «${selectedCase.title}»، پیرو درخواست ثبت‌شده معروض می‌دارد:

۱. مستند به ${caseDocs.length > 0 ? `${toPersianDigits(caseDocs.length)} فقره سند استخراج‌شده در بایگانی پرونده (${caseDocs[0].title})` : 'مستندات پیوست دادخواست'}، تعهدات قراردادی و قانونی طرف مقابل به‌طور کامل محرز است.
۲. ${matchingLaws[0] ? `به استناد ${matchingLaws[0].articleNumber} ${matchingLaws[0].sourceCode} (${matchingLaws[0].title})، خواسته موکل منطبق بر موازین صریح قانونی می‌باشد.` : 'خواسته موکل کاملاً مستند به اصول قانونی است.'}
۳. ${matchingLaws[1] ? `همچنین مطابق ${matchingLaws[1].articleNumber} ${matchingLaws[1].sourceCode}، مطالبه خسارات قانونی و هزینه‌های دادرسی نیز قابل اجابت است.` : 'استدعای رسیدگی و صدور رأی شایسته به نفع موکل را دارد.'}

با تجدید احترام
سعید نقدی — وکیل پایه یک دادگستری`;

        const approval = dispatchAgentMission({
          caseId: selectedCase.id,
          actionTitle: `پیش‌نویس هوشمند برای پرونده ${selectedCase.caseNumber}: ${cleanPrompt.slice(0, 48)}`,
          missionType: cleanPrompt.includes('قرارداد')
            ? 'CONTRACT_FINALIZE'
            : cleanPrompt.includes('استعلام')
            ? 'REGISTRY_INQUIRY'
            : 'SANA_FILING',
          targetGateway: cleanPrompt.includes('قرارداد')
            ? 'ارسال رسمی به موکل پس از تأیید'
            : 'درگاه الکترونیک سامانه ثنا (عدل‌ایران)',
          impactSummary: `مأموریت ایجادشده از گفت‌وگوی دستیار هوشمند برای پرونده ${selectedCase.caseNumber}. نیازمند بررسی، ویرایش نهایی و تأیید وکیل پیش از ارسال است.`,
          draftText: draftBody,
          legalCitations: citations.length > 0 ? citations : ['مواد ۲۱۹ و ۲۲۰ قانون مدنی'],
          riskLevel: 'HIGH',
        });

        linkedApprovalId = approval.id;
        assistantText = `پیش‌نویس حقوقی برای پرونده ${selectedCase.caseNumber} (${selectedCase.title}) بر اساس ${toPersianDigits(caseDocs.length)} سند OCRشده و استنادات قانونی مرتبط آماده شد.\n\nمطابق اصل حاکمیتی Human-in-the-Loop، این پیش‌نویس برای بررسی، ویرایش مستقیم و امضای تأیید نهایی شما به کارتابل «تأییدیه‌های در انتظار» ارسال گردید و تا پیش از تأیید صریح وکیل هیچ ارسالی به سامانه ثنا یا موکل انجام نخواهد شد.`;
      } else {
        assistantText = `تحلیل هوشمند پرونده کلاسه ${selectedCase.caseNumber} (${selectedCase.title}):\n\n• جایگاه حقوقی و استراتژی پیشنهادی: با توجه به مرجع رسیدگی (${selectedCase.courtBranch}) و ${toPersianDigits(caseDocs.length)} سند بررسی‌شده در بایگانی، نقطه اتکای اصلی دفاعیه بر مستندات کتبی و تطبیق دقیق تاریخ تعهدات است.\n• مستندات کلیدی مرتبط در بانک قوانین:\n${matchingLaws.map((l, idx) => `  ${toPersianDigits(idx + 1)}. ${l.articleNumber} ${l.sourceCode}: ${l.title}`).join('\n')}\n• اقدام پیشنهادی بعدی: در صورت تمایل، می‌توانید با کلیک روی «تولید لایحه دفاعیه» یا ارسال دستور مستقیم، پیش‌نویس رسمی را جهت ورود به کارتابل تأیید وکیل ایجاد کنید.`;
      }

      const botMsg: ChatMessage = {
        id: `msg-a-${Date.now() + 1}`,
        sender: 'ASSISTANT',
        content: assistantText,
        timestampShamsi: getNowShamsiTimestamp(),
        citations,
        linkedApprovalId,
      };

      setChatMessages((prev) => [...prev, userMsg, botMsg]);
    },
    [cases, clients, dispatchAgentMission, documents]
  );

  const approveMission = useCallback(
    (approvalId: string, editedDraft: string, note: string): boolean => {
      if (!canApproveLegalActions) {
        notify(
          'مجوز تأیید نهایی مأموریت‌های دارای اثر حقوقی منحصراً در اختیار وکیل پایه یک مدیر (سعید نقدی) است.',
          'warning'
        );
        return false;
      }

      const target = approvals.find((a) => a.id === approvalId);
      if (!target) return false;

      const decidedAt = getNowShamsiTimestamp();

      setApprovals((prev) =>
        prev.map((item) =>
          item.id === approvalId
            ? {
                ...item,
                editableDraft: editedDraft,
                status: 'APPROVED',
                decidedShamsi: decidedAt,
                reviewerName: currentUser.fullName,
                decisionNote: note.trim() || 'متن بررسی و توسط وکیل تأیید نهایی شد.',
                steps: item.steps.map((s) =>
                  s.status === 'AWAITING_APPROVAL'
                    ? {
                        ...s,
                        status: 'COMPLETED',
                        detail: `تأیید و امضا توسط ${currentUser.fullName} در تاریخ ${decidedAt}.`,
                      }
                    : s
                ),
              }
            : item
        )
      );

      pushActivity(
        `تأیید وکیل و اجرای مأموریت پرونده ${target.caseNumber}`,
        'APPROVAL',
        '/approvals'
      );
      pushAudit(
        currentUser,
        'APPROVAL_EXECUTED',
        'ApprovalRequest',
        approvalId,
        `تأیید نهایی مأموریت «${target.actionTitle}» (پرونده ${target.caseNumber}) با یادداشت: ${note.trim() || 'بدون توضیح اضافه'}.`
      );
      notify(`مأموریت پرونده ${target.caseNumber} با امضای وکیل تأیید و در گزارش ممیزی ثبت شد.`);
      return true;
    },
    [approvals, canApproveLegalActions, currentUser, notify, pushActivity, pushAudit]
  );

  const rejectMission = useCallback(
    (approvalId: string, editedDraft: string, reason: string): boolean => {
      if (!canApproveLegalActions) {
        notify(
          'تنها وکیل پایه یک مدیر (سعید نقدی) مجاز به رد یا ارجاع مأموریت‌ها در کارتابل تأیید است.',
          'warning'
        );
        return false;
      }

      const cleanReason = reason.trim();
      if (!cleanReason) {
        notify('لطفاً علت رد یا دستور اصلاح را برای ثبت در گزارش ممیزی وارد کنید.', 'warning');
        return false;
      }

      const target = approvals.find((a) => a.id === approvalId);
      if (!target) return false;

      const decidedAt = getNowShamsiTimestamp();

      setApprovals((prev) =>
        prev.map((item) =>
          item.id === approvalId
            ? {
                ...item,
                editableDraft: editedDraft,
                status: 'REJECTED',
                decidedShamsi: decidedAt,
                reviewerName: currentUser.fullName,
                decisionNote: cleanReason,
              }
            : item
        )
      );

      pushActivity(
        `رد و ارجاع به اصلاح مأموریت پرونده ${target.caseNumber}`,
        'APPROVAL',
        '/approvals'
      );
      pushAudit(
        currentUser,
        'APPROVAL_REJECTED',
        'ApprovalRequest',
        approvalId,
        `رد مأموریت «${target.actionTitle}» (پرونده ${target.caseNumber}) — علت: ${cleanReason}.`
      );
      notify(`مأموریت با ثبت علت رد به مرحله اصلاح ارجاع داده شد.`, 'info');
      return true;
    },
    [approvals, canApproveLegalActions, currentUser, notify, pushActivity, pushAudit]
  );

  // ---------- Enhanced Calendar + Bidirectional Chat Sync ----------

  const createCalendarEvent = useCallback(
    (input: CreateCalendarEventInput): CalendarEvent => {
      const linkedCase = input.caseId ? cases.find((c) => c.id === input.caseId) : undefined;
      const resolvedClientId = input.clientId || linkedCase?.clientId;
      const linkedClient = resolvedClientId
        ? clients.find((cl) => cl.id === resolvedClientId)
        : undefined;

      const priorityLevel: CalendarEventPriority =
        input.priorityLevel ?? labelToPriorityLevel(input.priority);
      const priorityLabel = input.priority ?? priorityLevelToLabel(priorityLevel);
      const normalizedDate = normalizeShamsiKey(input.shamsiDate);
      const timeLabel = toPersianDigits(input.timeLabel.trim() || '10:00');
      const eventId = `cal-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const cardMsgId = input.linkedConversationId
        ? `omsg-card-${Date.now()}-${Math.floor(Math.random() * 1000)}`
        : undefined;

      const reminders: EventReminder[] = (input.reminders ?? []).map((r, idx) => ({
        id: `rem-${Date.now()}-${idx}`,
        offsetMinutes: r.offsetMinutes,
        channel: r.channel,
        status: 'PENDING',
      }));

      const newEvent: CalendarEvent = {
        id: eventId,
        caseId: linkedCase?.id,
        caseNumber: linkedCase?.caseNumber,
        clientId: linkedClient?.id,
        clientName: linkedClient?.fullName,
        title: input.title.trim(),
        eventType: input.eventType,
        source: input.source ?? 'MANUAL',
        status: 'SCHEDULED',
        shamsiDate: normalizedDate,
        timeLabel,
        location: input.location.trim(),
        priority: priorityLabel,
        priorityLevel,
        notes: input.notes.trim(),
        externalRef: input.externalRef,
        reminders,
        sourceMessageId: input.sourceMessageId,
        linkedConversationId: input.linkedConversationId,
        linkedCardMessageId: cardMsgId,
      };

      setCalendarEvents((prev) => [newEvent, ...prev]);

      // Post interactive Event Card into linked chat conversation
      if (input.linkedConversationId && cardMsgId) {
        const ts = getNowShamsiTimestamp();
        const cardMsg: OfficeChatMessage = {
          id: cardMsgId,
          conversationId: input.linkedConversationId,
          senderId: currentUser.id,
          senderName: currentUser.fullName,
          senderRoleLabel: currentUser.roleLabel,
          messageType: 'EVENT_CARD',
          content: `رویداد تقویم: ${newEvent.title}`,
          timestampShamsi: ts,
          replyToId: input.sourceMessageId,
          linkedEventId: eventId,
        };
        setOfficeChatMessages((prev) => [...prev, cardMsg]);
        setChatConversations((prev) =>
          prev.map((c) =>
            c.id === input.linkedConversationId ? { ...c, updatedShamsi: ts } : c
          )
        );
      }

      pushAudit(
        currentUser,
        'CALENDAR_EVENT_CREATED',
        'CalendarEvent',
        eventId,
        `ثبت اقدام «${newEvent.title}» برای ${formatShamsiReadable(normalizedDate)}${
          input.linkedConversationId ? ' و ارسال کارت در گفتگو.' : '.'
        }`
      );
      notify(
        input.linkedConversationId
          ? `اقدام «${newEvent.title}» در تقویم ثبت و کارت رسمی آن به گفتگو ارسال شد.`
          : `اقدام «${newEvent.title}» در تقویم دفتر ثبت شد.`
      );
      return newEvent;
    },
    [cases, clients, currentUser, notify, pushAudit]
  );

  const updateCalendarEvent = useCallback(
    (eventId: string, patch: UpdateCalendarEventInput) => {
      const existing = calendarEvents.find((ev) => ev.id === eventId);
      if (!existing) return;

      const nextCaseId = patch.caseId !== undefined ? patch.caseId : existing.caseId;
      const linkedCase = nextCaseId ? cases.find((c) => c.id === nextCaseId) : undefined;
      const nextClientId =
        patch.clientId !== undefined
          ? patch.clientId
          : linkedCase?.clientId ?? existing.clientId;
      const linkedClient = nextClientId
        ? clients.find((cl) => cl.id === nextClientId)
        : undefined;

      const nextPriorityLevel =
        patch.priorityLevel ??
        (patch.priority ? labelToPriorityLevel(patch.priority) : existing.priorityLevel);
      const nextTitle = patch.title !== undefined ? patch.title.trim() : existing.title;
      const nextDate =
        patch.shamsiDate !== undefined
          ? normalizeShamsiKey(patch.shamsiDate)
          : existing.shamsiDate;
      const nextStatus = patch.status ?? existing.status;

      let linkedConversationId =
        patch.linkedConversationId !== undefined
          ? patch.linkedConversationId || undefined
          : existing.linkedConversationId;
      let linkedCardMessageId = existing.linkedCardMessageId;

      const nextReminders: EventReminder[] = patch.reminders
        ? patch.reminders.map((r, idx) => ({
            id: `rem-${Date.now()}-${idx}`,
            offsetMinutes: r.offsetMinutes,
            channel: r.channel,
            status: nextStatus === 'CANCELLED' ? 'CANCELLED' : 'PENDING',
          }))
        : existing.reminders.map((r) => ({
            ...r,
            status: nextStatus === 'CANCELLED' ? 'CANCELLED' : r.status,
          }));

      const ts = getNowShamsiTimestamp();

      // If newly linked to a chat conversation, post a new card
      if (linkedConversationId && !existing.linkedCardMessageId) {
        linkedCardMessageId = `omsg-card-${Date.now()}`;
        const cardMsg: OfficeChatMessage = {
          id: linkedCardMessageId,
          conversationId: linkedConversationId,
          senderId: currentUser.id,
          senderName: currentUser.fullName,
          senderRoleLabel: currentUser.roleLabel,
          messageType: 'EVENT_CARD',
          content: `رویداد تقویم: ${nextTitle}`,
          timestampShamsi: ts,
          linkedEventId: eventId,
        };
        setOfficeChatMessages((prev) => [...prev, cardMsg]);
        setChatConversations((prev) =>
          prev.map((c) => (c.id === linkedConversationId ? { ...c, updatedShamsi: ts } : c))
        );
      } else if (existing.linkedCardMessageId) {
        // Sync updated title/status text on existing linked chat card
        setOfficeChatMessages((prev) =>
          prev.map((m) =>
            m.id === existing.linkedCardMessageId
              ? {
                  ...m,
                  content: `رویداد تقویم (${CALENDAR_STATUS_LABELS[nextStatus]}): ${nextTitle}`,
                }
              : m
          )
        );
      }

      setCalendarEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                title: nextTitle,
                eventType: patch.eventType ?? ev.eventType,
                source: patch.source ?? ev.source,
                status: nextStatus,
                shamsiDate: nextDate,
                timeLabel:
                  patch.timeLabel !== undefined
                    ? toPersianDigits(patch.timeLabel.trim())
                    : ev.timeLabel,
                location: patch.location !== undefined ? patch.location.trim() : ev.location,
                notes: patch.notes !== undefined ? patch.notes.trim() : ev.notes,
                priorityLevel: nextPriorityLevel,
                priority: priorityLevelToLabel(nextPriorityLevel),
                caseId: linkedCase?.id,
                caseNumber: linkedCase?.caseNumber,
                clientId: linkedClient?.id,
                clientName: linkedClient?.fullName,
                reminders: nextReminders,
                linkedConversationId,
                linkedCardMessageId,
              }
            : ev
        )
      );

      pushAudit(
        currentUser,
        'CALENDAR_EVENT_UPDATED',
        'CalendarEvent',
        eventId,
        `ویرایش اقدام «${nextTitle}» (وضعیت: ${CALENDAR_STATUS_LABELS[nextStatus]}).`
      );
      notify(
        existing.linkedCardMessageId
          ? 'تغییرات اقدام ذخیره شد و کارت مرتبط در گفتگو نیز به‌روزرسانی گردید.'
          : 'اقدام با موفقیت به‌روزرسانی شد.'
      );
    },
    [calendarEvents, cases, clients, currentUser, notify, pushAudit]
  );

  const setCalendarEventStatus = useCallback(
    (eventId: string, status: CalendarEventStatus) => {
      updateCalendarEvent(eventId, { status });
    },
    [updateCalendarEvent]
  );

  const deleteCalendarEvent = useCallback(
    (eventId: string) => {
      const target = calendarEvents.find((ev) => ev.id === eventId);
      if (!target) return;
      setCalendarEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      if (target.linkedCardMessageId) {
        setOfficeChatMessages((prev) =>
          prev.map((m) =>
            m.id === target.linkedCardMessageId
              ? { ...m, content: `رویداد لغو/حذف شده از تقویم: ${target.title}` }
              : m
          )
        );
      }
      pushAudit(
        currentUser,
        'CALENDAR_EVENT_DELETED',
        'CalendarEvent',
        eventId,
        `حذف اقدام «${target.title}» از تقویم دفتر.`
      );
      notify(`اقدام «${target.title}» از تقویم حذف شد.`, 'info');
    },
    [calendarEvents, currentUser, notify, pushAudit]
  );

  // ---------- Internal Telegram-like Chat ----------

  const sendOfficeMessage = useCallback(
    (input: {
      conversationId: string;
      content: string;
      replyToId?: string;
      attachments?: ChatAttachment[];
    }): OfficeChatMessage | null => {
      const conv = chatConversations.find((c) => c.id === input.conversationId);
      if (!conv) return null;

      // Enforce channel read-only rule for non-admins
      if (conv.type === 'CHANNEL') {
        const myMembership = conv.members.find((m) => m.userId === currentUser.id);
        const canPost =
          currentUser.role === 'MANAGING_LAWYER' ||
          myMembership?.role === 'OWNER' ||
          myMembership?.role === 'ADMIN';
        if (!canPost) {
          notify('ارسال پیام در کانال‌ها منحصراً در اختیار مدیر و ادمین‌های کانال است.', 'warning');
          return null;
        }
      }

      const trimmed = input.content.trim();
      if (!trimmed && (!input.attachments || input.attachments.length === 0)) {
        return null;
      }

      const ts = getNowShamsiTimestamp();
      const msg: OfficeChatMessage = {
        id: `omsg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        conversationId: input.conversationId,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderRoleLabel: currentUser.roleLabel,
        messageType: 'TEXT',
        content: trimmed || 'پیوست فایل ارسال شد',
        timestampShamsi: ts,
        replyToId: input.replyToId,
        attachments: input.attachments,
      };

      setOfficeChatMessages((prev) => [...prev, msg]);
      setChatConversations((prev) =>
        prev.map((c) => (c.id === input.conversationId ? { ...c, updatedShamsi: ts } : c))
      );
      return msg;
    },
    [chatConversations, currentUser, notify]
  );

  const createConversation = useCallback(
    (input: CreateConversationInput): ChatConversation => {
      const linkedCase = input.caseId ? cases.find((c) => c.id === input.caseId) : undefined;
      const todayKey = addDaysFromTodayKey(0);
      const uniqueIds = Array.from(new Set([currentUser.id, ...input.memberUserIds]));
      const convId = `conv-${Date.now()}`;
      const ts = getNowShamsiTimestamp();

      const conv: ChatConversation = {
        id: convId,
        type: input.type,
        title: input.title.trim(),
        description: input.description.trim(),
        caseId: linkedCase?.id,
        caseNumber: linkedCase?.caseNumber,
        unreadCount: 0,
        members: uniqueIds.map((uid) => ({
          userId: uid,
          role: uid === currentUser.id ? 'OWNER' : 'MEMBER',
          joinedShamsi: todayKey,
        })),
        updatedShamsi: ts,
      };

      const welcome: OfficeChatMessage = {
        id: `omsg-sys-${Date.now()}`,
        conversationId: convId,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderRoleLabel: currentUser.roleLabel,
        messageType: 'SYSTEM',
        content: `${CONVERSATION_TYPE_LABELS[input.type]} «${conv.title}» توسط ${currentUser.fullName} ایجاد شد.`,
        timestampShamsi: ts,
      };

      setChatConversations((prev) => [conv, ...prev]);
      setOfficeChatMessages((prev) => [...prev, welcome]);
      notify(`${CONVERSATION_TYPE_LABELS[input.type]} «${conv.title}» ایجاد شد.`);
      return conv;
    },
    [cases, currentUser, notify]
  );

  const togglePinMessage = useCallback(
    (conversationId: string, messageId: string) => {
      setChatConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                pinnedMessageId: c.pinnedMessageId === messageId ? undefined : messageId,
              }
            : c
        )
      );
      notify('وضعیت سنجاق پیام به‌روزرسانی شد.', 'info');
    },
    [notify]
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setChatConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId && c.unreadCount > 0 ? { ...c, unreadCount: 0 } : c
      )
    );
  }, []);

  const addMemberToConversation = useCallback(
    (conversationId: string, userId: string) => {
      const user = OFFICE_USERS.find((u) => u.id === userId);
      if (!user) return;
      const todayKey = addDaysFromTodayKey(0);
      setChatConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          if (c.members.some((m) => m.userId === userId)) return c;
          return {
            ...c,
            members: [
              ...c.members,
              { userId, role: 'MEMBER', joinedShamsi: todayKey },
            ],
          };
        })
      );
      notify(`«${user.fullName}» به گفتگو اضافه شد.`);
    },
    [notify]
  );

  const removeMemberFromConversation = useCallback(
    (conversationId: string, userId: string) => {
      const user = OFFICE_USERS.find((u) => u.id === userId);
      setChatConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          const target = c.members.find((m) => m.userId === userId);
          if (!target || target.role === 'OWNER') return c;
          return {
            ...c,
            members: c.members.filter((m) => m.userId !== userId),
          };
        })
      );
      if (user) {
        notify(`«${user.fullName}» از گفتگو حذف شد.`, 'info');
      }
    },
    [notify]
  );

  // ---------- Adliran Safe Import State Application ----------

  const applyAdliranImportResult = useCallback(
    (payload: AdliranImportApplyPayload) => {
      const todayDisplay = toPersianDigits(addDaysFromTodayKey(0));

      setAdliranSyncJobs((prev) => [payload.job, ...prev.slice(0, 20)]);

      const createdClientIdByNat = new Map<string, string>();
      const newClientEntries: Client[] = [];

      for (const rc of payload.acceptedClients) {
        const already = clients.find(
          (cl) => normalizeAsciiDigits(cl.nationalId) === rc.nationalId
        );
        if (already) {
          createdClientIdByNat.set(rc.nationalId, already.id);
          continue;
        }
        const id = `cli-adl-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
        createdClientIdByNat.set(rc.nationalId, id);
        newClientEntries.push({
          id,
          fullName: rc.fullName,
          nationalId: toPersianDigits(rc.nationalId),
          clientType: rc.clientType,
          phone: toPersianDigits(rc.phone),
          address: rc.address,
          notes: `واردشده به‌صورت امن از سشن مرورگر عدل ایران (شماره قرارداد: ${toPersianDigits(rc.contractNumber)})`,
          registeredShamsi: todayDisplay,
          externalRef: rc.contractNumber,
          communications: [
            {
              id: `com-adl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              dateShamsi: todayDisplay,
              channel: 'ابلاغیه رسمی',
              summary: `همگام‌سازی خودکار از عدل ایران — قرارداد ${toPersianDigits(rc.contractNumber)}.`,
            },
          ],
        });
      }

      if (newClientEntries.length > 0) {
        setClients((prev) => [...newClientEntries, ...prev]);
      }

      const newCaseEntries: LegalCase[] = [];
      for (const cs of payload.acceptedCases) {
        const clientId =
          createdClientIdByNat.get(cs.clientNationalId) ??
          clients.find((cl) => normalizeAsciiDigits(cl.nationalId) === cs.clientNationalId)?.id ??
          clients[0]?.id ??
          'cli-1';

        newCaseEntries.push({
          id: `case-adl-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          caseNumber: toPersianDigits(cs.contractNumber),
          title: cs.title,
          domain: cs.domain,
          status: 'IN_PROGRESS',
          courtBranch: cs.courtBranch,
          opposingParty: cs.opposingParty,
          summary: 'پرونده واردشده از طریق اتصال امن مرورگر عدل ایران (بدون رمز عبور).',
          filedShamsi: todayDisplay,
          contractNumber: cs.contractNumber,
          clientId,
          assigneeName: currentUser.fullName,
        });
      }

      if (newCaseEntries.length > 0) {
        setCases((prev) => [...newCaseEntries, ...prev]);
      }

      const newEventEntries: CalendarEvent[] = [];
      for (const nt of payload.acceptedNotices) {
        const linkedCase = newCaseEntries.find((c) => c.contractNumber === nt.contractNumber);
        const linkedClientId =
          createdClientIdByNat.get(nt.clientNationalId) ??
          clients.find((cl) => normalizeAsciiDigits(cl.nationalId) === nt.clientNationalId)?.id;
        const linkedClientName =
          newClientEntries.find((cl) => cl.id === linkedClientId)?.fullName ??
          clients.find((cl) => cl.id === linkedClientId)?.fullName;

        newEventEntries.push({
          id: `cal-nt-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          caseId: linkedCase?.id,
          caseNumber: linkedCase?.caseNumber ?? toPersianDigits(nt.contractNumber),
          clientId: linkedClientId,
          clientName: linkedClientName,
          title: nt.title,
          eventType: 'HEARING',
          source: 'NOTICE_SYSTEM',
          status: 'SCHEDULED',
          shamsiDate: normalizeShamsiKey(nt.shamsiDate),
          timeLabel: toPersianDigits(nt.timeLabel),
          location: nt.location,
          priority: 'فوری',
          priorityLevel: 'URGENT',
          notes: nt.notes || 'ثبت خودکار از سامانه ابلاغ عدل ایران.',
          externalRef: nt.noticeNumber,
          reminders: [
            {
              id: `rem-nt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              offsetMinutes: 1440,
              channel: 'IN_APP',
              status: 'PENDING',
            },
          ],
        });
      }

      if (newEventEntries.length > 0) {
        setCalendarEvents((prev) => [...newEventEntries, ...prev]);
      }

      pushActivity(
        `ورود از عدل ایران: ${toPersianDigits(payload.job.newClientsCount)} موکل جدید، ${toPersianDigits(payload.job.duplicateCount)} تکراری`,
        'CLIENT',
        '/integrations/adliran'
      );
      pushAudit(
        currentUser,
        'ADLIRAN_SYNC_COMPLETED',
        'AdliranSyncJob',
        payload.job.id,
        `پایان استخراج عدل ایران — کل: ${toPersianDigits(payload.job.totalContracts)}، جدید: ${toPersianDigits(payload.job.newClientsCount)}، تکراری: ${toPersianDigits(payload.job.duplicateCount)}، ناموفق: ${toPersianDigits(payload.job.failedCount)}.`
      );
    },
    [clients, currentUser, pushActivity, pushAudit]
  );

  const toggleIntegration = useCallback(
    (integrationId: string) => {
      const target = integrations.find((i) => i.id === integrationId);
      if (!target) return;
      const nextState = !target.enabled;
      setIntegrations((prev) =>
        prev.map((item) =>
          item.id === integrationId
            ? { ...item, enabled: nextState, lastSyncShamsi: getNowShamsiTimestamp() }
            : item
        )
      );
      pushAudit(
        currentUser,
        'INTEGRATION_TOGGLED',
        'Integration',
        integrationId,
        `${nextState ? 'فعال‌سازی' : 'غیرفعال‌سازی'} درگاه «${target.name}».`
      );
      notify(`${target.name} ${nextState ? 'فعال' : 'غیرفعال'} شد.`, 'info');
    },
    [currentUser, integrations, notify, pushAudit]
  );

  const updateGovernancePolicy = useCallback(
    (patch: Partial<OfficeGovernancePolicy>) => {
      setGovernancePolicy((prev) => ({ ...prev, ...patch }));
      pushAudit(
        currentUser,
        'HITL_POLICY_UPDATED',
        'GovernancePolicy',
        'office-policy',
        'به‌روزرسانی قواعد نظارت وکیل (HITL) و سیاست‌های امنیتی دفتر.'
      );
      notify('تنظیمات حاکمیتی دفتر با موفقیت ذخیره شد.');
    },
    [currentUser, notify, pushAudit]
  );

  const kpiStats = useMemo(() => {
    const activeCasesCount = cases.filter((c) => c.status !== 'CLOSED').length + 22;
    const clientsCount = clients.length + 149;
    const documentsCount = documents.length + 335;
    const pendingApprovalsCount = approvals.filter(
      (a) => a.status === 'PENDING_LAWYER_APPROVAL'
    ).length;
    const unreadChatCount = chatConversations.reduce((acc, c) => acc + c.unreadCount, 0);

    const inProgress = cases.filter((c) => c.status === 'IN_PROGRESS').length + 12;
    const closed = cases.filter((c) => c.status === 'CLOSED').length + 15;
    const actionRequired = cases.filter((c) => c.status === 'ACTION_REQUIRED').length + 5;
    const total = Math.max(1, inProgress + closed + actionRequired);

    const inProgressPct = Math.round((inProgress / total) * 100);
    const closedPct = Math.round((closed / total) * 100);
    const actionRequiredPct = Math.max(0, 100 - inProgressPct - closedPct);

    return {
      activeCasesCount,
      clientsCount,
      documentsCount,
      pendingApprovalsCount,
      unreadChatCount,
      caseBreakdown: {
        inProgress,
        closed,
        actionRequired,
        inProgressPct,
        closedPct,
        actionRequiredPct,
      },
    };
  }, [approvals, cases, chatConversations, clients.length, documents.length]);

  const value = useMemo<LegalOfficeContextValue>(
    () => ({
      users: OFFICE_USERS,
      currentUser,
      switchUser,
      canApproveLegalActions,
      clients,
      cases,
      documents,
      approvals,
      knowledgeBase: INITIAL_KNOWLEDGE_BASE,
      calendarEvents,
      auditLogs,
      recentActivities,
      chatMessages,
      chatConversations,
      officeChatMessages,
      adliranSyncJobs,
      integrations,
      governancePolicy,
      toast,
      dismissToast,
      notify,
      kpiStats,
      createClient,
      addClientCommunication,
      createCase,
      updateCaseStatus,
      uploadAndOcrDocument,
      sendChatMessage,
      dispatchAgentMission,
      approveMission,
      rejectMission,
      createCalendarEvent,
      updateCalendarEvent,
      setCalendarEventStatus,
      deleteCalendarEvent,
      sendOfficeMessage,
      createConversation,
      togglePinMessage,
      markConversationRead,
      addMemberToConversation,
      removeMemberFromConversation,
      applyAdliranImportResult,
      toggleIntegration,
      updateGovernancePolicy,
    }),
    [
      addClientCommunication,
      addMemberToConversation,
      adliranSyncJobs,
      applyAdliranImportResult,
      approvals,
      approveMission,
      auditLogs,
      calendarEvents,
      canApproveLegalActions,
      cases,
      chatConversations,
      chatMessages,
      clients,
      createCalendarEvent,
      createCase,
      createClient,
      createConversation,
      currentUser,
      deleteCalendarEvent,
      dismissToast,
      dispatchAgentMission,
      documents,
      governancePolicy,
      integrations,
      kpiStats,
      markConversationRead,
      notify,
      officeChatMessages,
      recentActivities,
      rejectMission,
      removeMemberFromConversation,
      sendChatMessage,
      sendOfficeMessage,
      setCalendarEventStatus,
      switchUser,
      toast,
      toggleIntegration,
      togglePinMessage,
      updateCalendarEvent,
      updateCaseStatus,
      updateGovernancePolicy,
      uploadAndOcrDocument,
    ]
  );

  return (
    <LegalOfficeContext.Provider value={value}>{children}</LegalOfficeContext.Provider>
  );
}

export function useLegalOffice(): LegalOfficeContextValue {
  const ctx = useContext(LegalOfficeContext);
  if (!ctx) {
    throw new Error('useLegalOffice must be used within LegalOfficeProvider');
  }
  return ctx;
}
