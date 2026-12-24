import crypto from 'node:crypto';
import {
  AdliranImportContractPayload,
  AdliranImportedRecordSummary,
  AdliranSpeedMode,
  AdliranSyncJob,
  AdliranSyncSource,
  SyncTokenSummary,
} from '@/src/types/legal';
import { getNowShamsiTehranTimestamp, normalizeShamsiKey } from '@/src/lib/jalali';

interface StoredSyncToken {
  id: string;
  label: string;
  tokenHash: string;
  tokenPrefix: string;
  createdAtShamsi: string;
  lastUsedShamsi?: string;
  revokedAtShamsi?: string;
}

interface AdliranServerState {
  tokens: StoredSyncToken[];
  jobs: AdliranSyncJob[];
  knownNationalIds: Set<string>;
  knownContractNumbers: Set<string>;
  knownNoticeNumbers: Set<string>;
}

const globalForAdliran = globalThis as unknown as {
  __adliranStore?: AdliranServerState;
};

function hashToken(plain: string): string {
  return crypto.createHash('sha256').update(plain).digest('hex');
}

function getStore(): AdliranServerState {
  if (!globalForAdliran.__adliranStore) {
    globalForAdliran.__adliranStore = {
      tokens: [],
      jobs: [],
      // Pre-seed existing initial client nationalIds & notice refs so first import accurately marks real duplicates
      knownNationalIds: new Set([
        '0078451239',
        '10103849211',
        '0062198431',
        '0051128490',
        '14008942105',
      ]),
      knownContractNumbers: new Set(['14030754', '14030819', '14030642', '14030903', '14030510']),
      knownNoticeNumbers: new Set(['NOT-1405-8812']),
    };
  }
  return globalForAdliran.__adliranStore;
}

export function sanitizeText(value: unknown, maxLen = 240): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

export function toAsciiDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/\s+/g, '');
}

export function listSyncTokens(): SyncTokenSummary[] {
  return getStore().tokens.map((t) => ({
    id: t.id,
    label: t.label,
    tokenPrefix: t.tokenPrefix,
    createdAtShamsi: t.createdAtShamsi,
    lastUsedShamsi: t.lastUsedShamsi,
    revokedAtShamsi: t.revokedAtShamsi,
    isActive: !t.revokedAtShamsi,
  }));
}

export function createSyncToken(label: string, revokeExisting = false): {
  token: string;
  summary: SyncTokenSummary;
} {
  const store = getStore();
  const nowShamsi = getNowShamsiTehranTimestamp();

  if (revokeExisting) {
    store.tokens = store.tokens.map((t) =>
      t.revokedAtShamsi ? t : { ...t, revokedAtShamsi: nowShamsi }
    );
  }

  const rawSecret = crypto.randomBytes(24).toString('base64url');
  const plainToken = `sn_adl_${rawSecret}`;
  const stored: StoredSyncToken = {
    id: `tok-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    label: sanitizeText(label, 80) || 'کلید همگام‌سازی مرورگر وکیل',
    tokenHash: hashToken(plainToken),
    tokenPrefix: `${plainToken.slice(0, 13)}...${plainToken.slice(-4)}`,
    createdAtShamsi: nowShamsi,
  };

  store.tokens.unshift(stored);

  return {
    token: plainToken,
    summary: {
      id: stored.id,
      label: stored.label,
      tokenPrefix: stored.tokenPrefix,
      createdAtShamsi: stored.createdAtShamsi,
      isActive: true,
    },
  };
}

export function revokeSyncToken(tokenId: string): boolean {
  const store = getStore();
  const found = store.tokens.find((t) => t.id === tokenId && !t.revokedAtShamsi);
  if (!found) return false;
  found.revokedAtShamsi = getNowShamsiTehranTimestamp();
  return true;
}

export function verifyBearerToken(authHeader: string | null): StoredSyncToken | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const plain = authHeader.slice(7).trim();
  if (!plain.startsWith('sn_adl_') || plain.length < 24) return null;

  const candidateHash = hashToken(plain);
  const store = getStore();
  const matched = store.tokens.find((t) => {
    if (t.revokedAtShamsi) return false;
    const a = Buffer.from(t.tokenHash, 'hex');
    const b = Buffer.from(candidateHash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });

  if (matched) {
    matched.lastUsedShamsi = getNowShamsiTehranTimestamp();
    return matched;
  }
  return null;
}

export function getAdliranStatus() {
  const store = getStore();
  return {
    latestJob: store.jobs[0] ?? null,
    jobs: store.jobs.slice(0, 12),
    activeTokensCount: store.tokens.filter((t) => !t.revokedAtShamsi).length,
    tokens: listSyncTokens(),
  };
}

export interface ProcessImportOptions {
  contracts: AdliranImportContractPayload[];
  source: AdliranSyncSource;
  speedMode: AdliranSpeedMode;
  durationSec?: number;
}

export function processAdliranImport(options: ProcessImportOptions): {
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
    domain: 'CIVIL' | 'REAL_ESTATE' | 'COMMERCIAL' | 'CRIMINAL';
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
} {
  const store = getStore();
  const startedShamsi = getNowShamsiTehranTimestamp();

  let newClientsCount = 0;
  let duplicateCount = 0;
  let failedCount = 0;
  const recentRecords: AdliranImportedRecordSummary[] = [];

  const acceptedClients: ReturnType<typeof processAdliranImport>['acceptedClients'] = [];
  const acceptedCases: ReturnType<typeof processAdliranImport>['acceptedCases'] = [];
  const acceptedNotices: ReturnType<typeof processAdliranImport>['acceptedNotices'] = [];

  for (const raw of options.contracts) {
    const contractNumber = toAsciiDigits(sanitizeText(raw.contractNumber, 40));
    const nationalId = toAsciiDigits(sanitizeText(raw.nationalId, 20));
    const clientFullName = sanitizeText(raw.clientFullName, 120);

    if (!contractNumber || !nationalId || !clientFullName || nationalId.length < 8) {
      failedCount += 1;
      recentRecords.push({
        id: `rec-f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'CLIENT',
        title: clientFullName || 'رکورد ناقص',
        identifier: contractNumber || nationalId || 'نامشخص',
        outcome: 'FAILED',
        detail: 'اطلاعات اجباری (کدملی/شماره قرارداد/نام) کامل نبود.',
      });
      continue;
    }

    const isClientDuplicate = store.knownNationalIds.has(nationalId);
    const isContractDuplicate = store.knownContractNumbers.has(contractNumber);

    if (isClientDuplicate && isContractDuplicate) {
      duplicateCount += 1;
      recentRecords.push({
        id: `rec-d-${contractNumber}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'CLIENT',
        title: clientFullName,
        identifier: contractNumber,
        outcome: 'DUPLICATE',
        detail: 'قبلاً بر اساس کدملی و شماره قرارداد ثبت شده است.',
      });
    } else {
      if (!isClientDuplicate) {
        store.knownNationalIds.add(nationalId);
        newClientsCount += 1;
        acceptedClients.push({
          fullName: clientFullName,
          nationalId,
          clientType: raw.clientType === 'LEGAL' || nationalId.length === 11 ? 'LEGAL' : 'NATURAL',
          phone: sanitizeText(raw.phone, 20) || 'ثبت‌نشده در عدل‌ایران',
          address: sanitizeText(raw.address, 220) || 'تهران',
          contractNumber,
        });
      }

      if (!isContractDuplicate) {
        store.knownContractNumbers.add(contractNumber);
        const allowedDomains = ['CIVIL', 'REAL_ESTATE', 'COMMERCIAL', 'CRIMINAL'] as const;
        const domain =
          raw.domain && (allowedDomains as readonly string[]).includes(raw.domain)
            ? raw.domain
            : 'CIVIL';
        acceptedCases.push({
          contractNumber,
          title: sanitizeText(raw.caseTitle, 160) || `قرارداد وکالت ${contractNumber}`,
          courtBranch: sanitizeText(raw.courtBranch, 120) || 'شعبه نامشخص (در انتظار استعلام)',
          opposingParty: sanitizeText(raw.opposingParty, 120) || 'طرف مقابل پرونده',
          domain,
          clientNationalId: nationalId,
        });
      }

      recentRecords.push({
        id: `rec-c-${contractNumber}-${Math.random().toString(36).slice(2, 6)}`,
        kind: !isClientDuplicate ? 'CLIENT' : 'CASE',
        title: clientFullName,
        identifier: contractNumber,
        outcome: 'CREATED',
        detail: !isClientDuplicate
          ? 'موکل و پرونده جدید از سشن امن مرورگر اضافه شد.'
          : 'پرونده/قرارداد جدید برای موکل موجود ثبت شد.',
      });
    }

    // Handle optional judicial notice (idempotent by noticeNumber)
    if (raw.notice && typeof raw.notice === 'object') {
      const noticeNumber = toAsciiDigits(sanitizeText(raw.notice.noticeNumber, 50));
      const noticeTitle = sanitizeText(raw.notice.title, 160);
      if (noticeNumber && noticeTitle) {
        if (store.knownNoticeNumbers.has(noticeNumber)) {
          recentRecords.push({
            id: `rec-nd-${noticeNumber}`,
            kind: 'NOTICE',
            title: noticeTitle,
            identifier: noticeNumber,
            outcome: 'DUPLICATE',
            detail: 'ابلاغیه قبلاً در تقویم اقدامات ثبت شده است.',
          });
        } else {
          store.knownNoticeNumbers.add(noticeNumber);
          acceptedNotices.push({
            noticeNumber,
            title: noticeTitle,
            shamsiDate: normalizeShamsiKey(sanitizeText(raw.notice.shamsiDate, 16)),
            timeLabel: sanitizeText(raw.notice.timeLabel, 8) || '10:00',
            location: sanitizeText(raw.notice.location, 140) || 'سامانه ابلاغ الکترونیک قضایی',
            notes: sanitizeText(raw.notice.notes, 320),
            contractNumber,
            clientNationalId: nationalId,
          });
          recentRecords.push({
            id: `rec-nc-${noticeNumber}`,
            kind: 'NOTICE',
            title: noticeTitle,
            identifier: noticeNumber,
            outcome: 'CREATED',
            detail: 'ابلاغیه به‌صورت خودکار در تقویم اقدامات درج شد.',
          });
        }
      }
    }
  }

  const totalContracts = options.contracts.length;
  const durationSec =
    typeof options.durationSec === 'number' && options.durationSec > 0
      ? Math.min(3600, Math.round(options.durationSec))
      : options.speedMode === 'SLOW'
      ? totalContracts * 5
      : options.speedMode === 'FAST'
      ? Math.max(2, totalContracts * 1)
      : Math.max(3, totalContracts * 3);

  const job: AdliranSyncJob = {
    id: `sync-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    source: options.source,
    speedMode: options.speedMode,
    status: failedCount === totalContracts && totalContracts > 0 ? 'FAILED' : failedCount > 0 ? 'PARTIAL' : 'COMPLETED',
    totalContracts,
    readCount: totalContracts - failedCount,
    newClientsCount,
    duplicateCount,
    failedCount,
    durationSec,
    startedShamsi,
    finishedShamsi: getNowShamsiTehranTimestamp(),
    recentRecords: recentRecords.slice(0, 12),
  };

  store.jobs.unshift(job);
  if (store.jobs.length > 25) {
    store.jobs = store.jobs.slice(0, 25);
  }

  return { job, acceptedClients, acceptedCases, acceptedNotices };
}

export function isSameOriginRequest(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!origin) return true; // Same-origin fetch in some environments omits Origin
  if (!host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}
