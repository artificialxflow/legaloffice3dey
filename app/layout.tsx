import type { Metadata } from 'next';
import './globals.css';
import { LegalOfficeProvider } from '@/src/context/LegalOfficeContext';

export const metadata: Metadata = {
  title: 'دفتر وکالت سعید نقدی — دستیار هوشمند حقوقی',
  description:
    'سامانه هوشمند مدیریت دفتر وکالت، پرونده‌های قضایی، بایگانی OCR و عامل حقوقی با نظارت وکیل (HITL)',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'دفتر وکالت سعید نقدی — دستیار هوشمند حقوقی',
    description:
      'سامانه هوشمند مدیریت دفتر وکالت، پرونده‌های قضایی، بایگانی OCR و عامل حقوقی با نظارت وکیل (HITL)',
    type: 'website',
    locale: 'fa_IR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'دفتر وکالت سعید نقدی — دستیار هوشمند حقوقی',
    description:
      'سامانه هوشمند مدیریت دفتر وکالت، پرونده‌های قضایی، بایگانی OCR و عامل حقوقی با نظارت وکیل (HITL)',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body suppressHydrationWarning className="bg-[#F4F7FB] text-slate-900 antialiased">
        <LegalOfficeProvider>{children}</LegalOfficeProvider>
      </body>
    </html>
  );
}
