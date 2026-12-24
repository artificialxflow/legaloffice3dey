export type UserRole = 'MANAGING_LAWYER' | 'LEGAL_EXPERT' | 'SECRETARY';

export interface OfficeUser {
  id: string;
  fullName: string;
  role: UserRole;
  roleLabel: string;
  licenseNumber?: string;
  email: string;
  avatarPath: string;
}

export type ClientType = 'NATURAL' | 'LEGAL';

export interface ClientCommunication {
  id: string;
  dateShamsi: string;
  channel: 'حضوری' | 'تلفنی' | 'پیام‌رسان امن' | 'ابلاغیه رسمی';
  summary: string;
}

export interface Client {
  id: string;
  fullName: string;
  nationalId: string;
  clientType: ClientType;
  phone: string;
  email?: string;
  address: string;
  notes: string;
  registeredShamsi: string;
  externalRef?: string;
  communications: ClientCommunication[];
}

export type CaseDomain = 'CIVIL' | 'REAL_ESTATE' | 'COMMERCIAL' | 'CRIMINAL';
export type CaseStatus = 'IN_PROGRESS' | 'CLOSED' | 'ACTION_REQUIRED';

export interface LegalCase {
  id: string;
  caseNumber: string;
  title: string;
  domain: CaseDomain;
  status: CaseStatus;
  courtBranch: string;
  opposingParty: string;
  claimAmountRial?: number;
  summary: string;
  filedShamsi: string;
  nextHearingShamsi?: string;
  contractNumber?: string;
  clientId: string;
  assigneeName: string;
}

export type DocumentCategory =
  | 'DEFENSE_BRIEF'
  | 'PETITION'
  | 'CONTRACT'
  | 'COURT_RULING'
  | 'JUDICIAL_NOTICE';

export interface OcrExtraction {
  extractedText: string;
  confidencePercent: number;
  extractedParties: string[];
  extractedDates: string[];
  extractedAmounts: string[];
  keyReferences: string[];
}

export interface CaseDocument {
  id: string;
  caseId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeKb: number;
  uploadedShamsi: string;
  ocrStatus: 'COMPLETED' | 'PENDING';
  ocr: OcrExtraction;
}

export interface MissionStep {
  id: string;
  label: string;
  status: 'COMPLETED' | 'AWAITING_APPROVAL' | 'PENDING';
  detail: string;
}

export type ApprovalStatus = 'PENDING_LAWYER_APPROVAL' | 'APPROVED' | 'REJECTED';
export type ApprovalRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ApprovalRequest {
  id: string;
  missionId: string;
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  actionTitle: string;
  missionType: 'SANA_FILING' | 'CLIENT_DISPATCH' | 'CONTRACT_FINALIZE' | 'REGISTRY_INQUIRY';
  targetGateway: string;
  requestedBy: string;
  impactSummary: string;
  editableDraft: string;
  legalCitations: string[];
  steps: MissionStep[];
  riskLevel: ApprovalRiskLevel;
  status: ApprovalStatus;
  submittedShamsi: string;
  decidedShamsi?: string;
  reviewerName?: string;
  decisionNote?: string;
}

export interface LegalKnowledgeArticle {
  id: string;
  sourceCode: string;
  articleNumber: string;
  title: string;
  domain: CaseDomain;
  content: string;
  keywords: string[];
  approvedYear: string;
}

// ---------- Calendar & Reminders ----------

export type CalendarEventType =
  | 'HEARING'
  | 'FOLLOW_UP'
  | 'CLIENT_CALL'
  | 'DEFECT_FIX'
  | 'CLIENT_MEETING'
  | 'APPEAL_DEADLINE'
  | 'EXPERT_CALL'
  | 'GENERAL'
  | 'DEADLINE'
  | 'FILING';

export type CalendarEventSource = 'MANUAL' | 'NOTICE_SYSTEM';
export type CalendarEventPriority = 'URGENT' | 'IMPORTANT' | 'NORMAL' | 'LOW';
export type CalendarEventStatus = 'SCHEDULED' | 'DONE' | 'CANCELLED';
export type ReminderChannel = 'IN_APP' | 'SMS' | 'TELEGRAM' | 'BALE';

export interface EventReminder {
  id: string;
  offsetMinutes: number;
  channel: ReminderChannel;
  status: 'PENDING' | 'SENT' | 'CANCELLED';
}

export interface CalendarEvent {
  id: string;
  caseId?: string;
  caseNumber?: string;
  clientId?: string;
  clientName?: string;
  title: string;
  eventType: CalendarEventType;
  source: CalendarEventSource;
  status: CalendarEventStatus;
  shamsiDate: string; // canonical YYYY/MM/DD (ASCII digits) for reliable sorting & grid match
  timeLabel: string; // HH:mm
  location: string;
  priority: 'فوری' | 'بالا' | 'مهم' | 'عادی' | 'کم‌اهمیت';
  priorityLevel: CalendarEventPriority;
  notes: string;
  externalRef?: string;
  reminders: EventReminder[];
  sourceMessageId?: string;
  linkedConversationId?: string;
  linkedCardMessageId?: string;
}

// ---------- Internal Telegram-like Chat ----------

export type ConversationType = 'DIRECT' | 'GROUP' | 'CHANNEL';
export type ConversationMemberRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type OfficeMessageType = 'TEXT' | 'EVENT_CARD' | 'SYSTEM';

export interface ChatAttachment {
  id: string;
  name: string;
  sizeKb: number;
  mimeType: string;
  linkedDocumentId?: string;
}

export interface ChatMember {
  userId: string;
  role: ConversationMemberRole;
  joinedShamsi: string;
}

export interface OfficeChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRoleLabel: string;
  messageType: OfficeMessageType;
  content: string;
  timestampShamsi: string;
  replyToId?: string;
  attachments?: ChatAttachment[];
  linkedEventId?: string;
}

export interface ChatConversation {
  id: string;
  type: ConversationType;
  title: string;
  description: string;
  caseId?: string;
  caseNumber?: string;
  unreadCount: number;
  pinnedMessageId?: string;
  members: ChatMember[];
  updatedShamsi: string;
}

// ---------- Adliran Safe Browser Import ----------

export type AdliranSpeedMode = 'SLOW' | 'NORMAL' | 'FAST';
export type AdliranSyncSource = 'EXTENSION' | 'BOOKMARKLET' | 'TEST_SIMULATION';
export type AdliranSyncStatus = 'COMPLETED' | 'PARTIAL' | 'FAILED';

export interface SyncTokenSummary {
  id: string;
  label: string;
  tokenPrefix: string;
  createdAtShamsi: string;
  lastUsedShamsi?: string;
  revokedAtShamsi?: string;
  isActive: boolean;
}

export interface AdliranImportedRecordSummary {
  id: string;
  kind: 'CLIENT' | 'CASE' | 'NOTICE';
  title: string;
  identifier: string;
  outcome: 'CREATED' | 'DUPLICATE' | 'FAILED';
  detail: string;
}

export interface AdliranSyncJob {
  id: string;
  source: AdliranSyncSource;
  speedMode: AdliranSpeedMode;
  status: AdliranSyncStatus;
  totalContracts: number;
  readCount: number;
  newClientsCount: number;
  duplicateCount: number;
  failedCount: number;
  durationSec: number;
  startedShamsi: string;
  finishedShamsi: string;
  recentRecords: AdliranImportedRecordSummary[];
}

export interface AdliranImportContractPayload {
  contractNumber: string;
  clientFullName: string;
  nationalId: string;
  clientType?: ClientType;
  phone?: string;
  address?: string;
  caseTitle?: string;
  courtBranch?: string;
  opposingParty?: string;
  domain?: CaseDomain;
  notice?: {
    noticeNumber: string;
    title: string;
    shamsiDate: string;
    timeLabel?: string;
    location?: string;
    notes?: string;
  };
}

// ---------- Existing Misc Types ----------

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  actorRoleLabel: string;
  actionCode: string;
  targetEntity: string;
  targetId: string;
  summary: string;
  timestampShamsi: string;
}

export interface RecentActivityItem {
  id: string;
  title: string;
  timeAgo: string;
  type: 'DOCUMENT' | 'CLIENT' | 'MISSION' | 'ASSIGNMENT' | 'APPROVAL';
  relatedRoute: string;
}

export interface ChatMessage {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  content: string;
  timestampShamsi: string;
  citations?: string[];
  linkedApprovalId?: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  enabled: boolean;
  requiresLawyerApproval: boolean;
  lastSyncShamsi: string;
}

export interface OfficeGovernancePolicy {
  requireApprovalForSana: boolean;
  requireApprovalForClientNotice: boolean;
  requireApprovalForContracts: boolean;
  autoRunPersianOcr: boolean;
  archiveRetentionYears: number;
}
