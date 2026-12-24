'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  GlobeLock,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { toPersianDigits } from '@/src/lib/format';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    users,
    currentUser,
    switchUser,
    kpiStats,
    cases,
    clients,
    documents,
    approvals,
    toast,
    dismissToast,
  } = useLegalOffice();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const navItems: NavItem[] = useMemo(
    () => [
      { href: '/dashboard', label: 'داشبورد', icon: LayoutDashboard },
      { href: '/clients', label: 'موکلان', icon: Users },
      { href: '/cases', label: 'پرونده‌ها', icon: Briefcase },
      { href: '/documents', label: 'اسناد و مدارک', icon: FileText },
      { href: '/assistant', label: 'دستیار هوشمند', icon: Bot },
      {
        href: '/approvals',
        label: 'تأییدیه‌های در انتظار',
        icon: ShieldCheck,
        badgeCount: kpiStats.pendingApprovalsCount,
      },
      { href: '/calendar', label: 'اقدامات / تقویم', icon: CalendarDays },
      {
        href: '/chat',
        label: 'گفتگوها',
        icon: MessageSquare,
        badgeCount: kpiStats.unreadChatCount,
      },
      { href: '/integrations/adliran', label: 'ورود از عدل ایران', icon: GlobeLock },
      { href: '/reports', label: 'گزارش‌ها', icon: BarChart3 },
      { href: '/settings', label: 'تنظیمات', icon: Settings },
    ],
    [kpiStats.pendingApprovalsCount, kpiStats.unreadChatCount]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { cases: [], clients: [], documents: [] };

    return {
      cases: cases
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.caseNumber.includes(q) ||
            c.opposingParty.toLowerCase().includes(q)
        )
        .slice(0, 3),
      clients: clients
        .filter(
          (cl) => cl.fullName.toLowerCase().includes(q) || cl.nationalId.includes(q)
        )
        .slice(0, 3),
      documents: documents
        .filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.ocr.extractedText.toLowerCase().includes(q)
        )
        .slice(0, 2),
    };
  }, [cases, clients, documents, searchQuery]);

  const hasSearchMatches =
    searchResults.cases.length > 0 ||
    searchResults.clients.length > 0 ||
    searchResults.documents.length > 0;

  const pendingApprovalsList = useMemo(
    () => approvals.filter((a) => a.status === 'PENDING_LAWYER_APPROVAL'),
    [approvals]
  );

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0F294A] text-white">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <Link
          href="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="focus-visible:outline-none"
        >
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="بستن منو"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all duration-200 ease-out whitespace-nowrap ${
                isActive
                  ? 'bg-[#1E40AF] text-white shadow-sm ring-1 ring-white/15'
                  : 'text-slate-200/85 hover:bg-white/8 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#F6DC7A]'
                      : 'text-slate-300/80 group-hover:text-white'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span className="persian-nums inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white shadow-sm">
                  {toPersianDigits(item.badgeCount)}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-[#163660]/90 p-3.5 border border-white/10">
          <div className="flex items-center justify-between text-xs font-medium text-[#F6DC7A]">
            <span>حاکمیت نظارت وکیل (HITL)</span>
            <ShieldCheck className="h-4 w-4 shrink-0" />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
            تمامی ارسال‌های سامانه ثنا و ابلاغیه‌های رسمی پیش از اجرا نیازمند تأیید صریح وکیل هستند.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#F4F7FB]">
      {/* Fixed Right Judicial Navy Sidebar (Desktop) */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-full border-e border-[#0B1F3A]">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[272px] max-w-[85vw] h-full shadow-2xl">{SidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-slate-950/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="بستن پس‌زمینه منو"
          />
        </div>
      )}

      {/* Main Column: Fixed Top Header + Zero-Shift Scrollable Content */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        <header className="z-30 flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 lg:px-7">
          {/* Right Zone: Mobile Menu + Global Instant Search */}
          <div className="flex flex-1 items-center gap-3 max-w-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              aria-label="باز کردن منوی ناوبری"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="جستجو در پرونده‌ها، موکلان و متن OCR اسناد..."
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-[#F8FAFC] pe-4 ps-10 text-[13px] text-slate-800 placeholder:text-slate-400 transition-all duration-200 focus:border-[#1E40AF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="پاک کردن جستجو"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute start-0 end-0 top-12 z-40 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  {!hasSearchMatches ? (
                    <div className="px-3 py-4 text-center text-xs text-slate-500">
                      موردی مطابق «{searchQuery}» یافت نشد.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.cases.length > 0 && (
                        <div>
                          <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400">
                            پرونده‌ها
                          </div>
                          {searchResults.cases.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onMouseDown={() => {
                                router.push('/cases');
                                setSearchQuery('');
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs hover:bg-slate-50 transition-colors"
                            >
                              <span className="font-medium text-slate-800 truncate">
                                {c.title}
                              </span>
                              <span className="persian-nums shrink-0 text-[11px] text-slate-500 ms-2">
                                {c.caseNumber}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.clients.length > 0 && (
                        <div>
                          <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400">
                            موکلان
                          </div>
                          {searchResults.clients.map((cl) => (
                            <button
                              key={cl.id}
                              type="button"
                              onMouseDown={() => {
                                router.push('/clients');
                                setSearchQuery('');
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs hover:bg-slate-50 transition-colors"
                            >
                              <span className="font-medium text-slate-800">{cl.fullName}</span>
                              <span className="persian-nums text-[11px] text-slate-500">
                                {cl.phone}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.documents.length > 0 && (
                        <div>
                          <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400">
                            اسناد و OCR
                          </div>
                          {searchResults.documents.map((doc) => (
                            <button
                              key={doc.id}
                              type="button"
                              onMouseDown={() => {
                                router.push('/documents');
                                setSearchQuery('');
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs hover:bg-slate-50 transition-colors"
                            >
                              <span className="font-medium text-slate-800 truncate">
                                {doc.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Left Zone: Notifications + Role Switcher / User Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setRoleMenuOpen(false);
                }}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0F294A] transition-colors"
                aria-label="اعلان‌های کارتابل تأیید"
              >
                <Bell className="h-[18px] w-[18px]" />
                {kpiStats.pendingApprovalsCount > 0 && (
                  <span className="persian-nums absolute -top-1 -start-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {toPersianDigits(kpiStats.pendingApprovalsCount)}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute end-0 top-12 z-40 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">
                      مأموریت‌های در انتظار تأیید وکیل
                    </span>
                    <Link
                      href="/approvals"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-medium text-[#1E40AF] hover:underline"
                    >
                      مشاهده کارتابل
                    </Link>
                  </div>
                  <div className="mt-2 space-y-1.5 max-h-64 overflow-y-auto">
                    {pendingApprovalsList.length === 0 ? (
                      <div className="py-5 text-center text-xs text-slate-500">
                        تمامی مأموریت‌ها بررسی و تعیین تکلیف شده‌اند.
                      </div>
                    ) : (
                      pendingApprovalsList.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            router.push('/approvals');
                          }}
                          className="w-full rounded-lg p-2.5 text-start hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200/70"
                        >
                          <div className="text-xs font-medium text-slate-800 line-clamp-1">
                            {item.actionTitle}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 persian-nums">
                            <span>پرونده {item.caseNumber}</span>
                            <span>·</span>
                            <span>{item.submittedShamsi}</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile + Instant Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setRoleMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 hover:bg-slate-50 transition-all duration-200"
              >
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#0F294A] ring-1 ring-[#D4AF37]/50 flex items-center justify-center text-xs font-bold text-[#F6DC7A]">
                  {!avatarFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentUser.avatarPath}
                      alt={currentUser.fullName}
                      className="h-8 w-8 object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <span>سن</span>
                  )}
                </div>
                <div className="hidden sm:block text-start">
                  <div className="text-xs font-bold text-slate-900 whitespace-nowrap">
                    {currentUser.fullName}
                  </div>
                  <div className="text-[11px] text-slate-500 whitespace-nowrap">
                    {currentUser.role === 'MANAGING_LAWYER'
                      ? 'وکیل مدیر دفتر'
                      : currentUser.role === 'LEGAL_EXPERT'
                      ? 'کارشناس حقوقی'
                      : 'منشی دفتر'}
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              {roleMenuOpen && (
                <div className="absolute end-0 top-12 z-40 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="px-2.5 py-2 border-b border-slate-100">
                    <div className="text-[11px] font-bold text-slate-500">
                      تعویض سریع نقش (بررسی سطوح دسترسی)
                    </div>
                  </div>
                  <div className="mt-1 space-y-1">
                    {users.map((u) => {
                      const active = u.id === currentUser.id;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            switchUser(u.id);
                            setRoleMenuOpen(false);
                          }}
                          className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-start transition-colors ${
                            active
                              ? 'bg-[#0F294A]/5 text-[#0F294A]'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold">{u.fullName}</div>
                            <div className="text-[11px] text-slate-500">{u.roleLabel}</div>
                          </div>
                          {active && (
                            <UserCheck className="h-4 w-4 shrink-0 text-[#1E40AF] mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Instant Feedback Toast */}
        {toast && (
          <div className="fixed bottom-5 start-5 z-50 max-w-md animate-fade-slide-in">
            <div
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${
                toast.tone === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-950'
                  : toast.tone === 'info'
                  ? 'border-blue-200 bg-blue-50 text-blue-950'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-950'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="leading-relaxed">{toast.message}</span>
              <button
                type="button"
                onClick={dismissToast}
                className="ms-auto rounded-md p-1 opacity-70 hover:opacity-100"
                aria-label="بستن اعلان"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Single Scrollable Main Area with Stable Scrollbar Gutter (Zero Horizontal Jump) */}
        <main className="flex-1 overflow-y-auto zero-shift-scroll p-4 lg:p-7">
          <div className="mx-auto max-w-[1360px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
