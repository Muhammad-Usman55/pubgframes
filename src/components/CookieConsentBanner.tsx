'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const CONSENT_STORAGE_KEY = 'aimrox_cookie_consent_v1';
const LEGACY_CONSENT_STORAGE_KEY = 'pubgframes_cookie_consent_v1';

type ConsentDecision = 'accepted' | 'essential';

function applyGoogleConsent(decision: ConsentDecision) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const granted = decision === 'accepted' ? 'granted' : 'denied';
  window.gtag('consent', 'update', {
    ad_storage: granted,
    ad_user_data: granted,
    ad_personalization: granted,
    analytics_storage: granted
  });
}

/** Lightweight, zero-CLS cookie consent notice supporting GDPR/AdSense transparency. */
export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = (window.localStorage.getItem(CONSENT_STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_CONSENT_STORAGE_KEY)) as ConsentDecision | null;
      if (saved === 'accepted' || saved === 'essential') {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, saved);
        applyGoogleConsent(saved);
        return;
      }
      const timer = window.setTimeout(() => setVisible(true), 250);
      return () => window.clearTimeout(timer);
    } catch {
      return;
    }
  }, []);

  const handleDecision = (decision: ConsentDecision) => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, decision);
    } catch {
      // Storage unavailable in private mode
    }
    applyGoogleConsent(decision);
    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-4 right-4 sm:right-auto sm:max-w-md z-[60] rounded-lg bg-[#ffffff] border border-[#c5cbd4] shadow-xl p-4 sm:p-5 space-y-3"
    >
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#0b0c0e]">Cookies &amp; Advertising Notice</p>
        <p className="text-xs sm:text-[13px] text-[#3d4350] leading-relaxed">
          Aimrox uses essential storage plus Google Analytics and Google AdSense cookies to measure performance and keep all FPS tools free. Review our{' '}
          <Link href="/privacy-policy" className="text-[#1f2de6] hover:underline font-medium">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link href="/cookie-policy" className="text-[#1f2de6] hover:underline font-medium">
            Cookie Policy
          </Link>.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleDecision('accepted')}
          className="px-3.5 py-2 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={() => handleDecision('essential')}
          className="px-3.5 py-2 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-[#0b0c0e] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          Essential only
        </button>
      </div>
    </aside>
  );
}
