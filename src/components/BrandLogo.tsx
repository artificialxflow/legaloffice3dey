'use client';

import React, { useState } from 'react';
import { Scale } from 'lucide-react';

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#163660] ring-1 ring-[#D4AF37]/40 shadow-sm overflow-hidden">
        {!imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/images/logo.svg"
            alt="نشان ترازوی عدالت دفتر وکالت سعید نقدی"
            className="h-11 w-11 object-contain"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <Scale className="h-6 w-6 text-[#D4AF37]" />
        )}
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="text-[15px] font-bold leading-snug text-white whitespace-nowrap">
            دفتر وکالت سعید نقدی
          </div>
          <div className="text-[11px] font-medium text-[#E7C65A]/90 whitespace-nowrap">
            دستیار هوشمند حقوقی
          </div>
        </div>
      )}
    </div>
  );
}
