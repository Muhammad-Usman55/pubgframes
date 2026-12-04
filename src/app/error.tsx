'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('PUBGFrames boundary error:', error);
  }, [error]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-14">
      <div className="p-6 sm:p-10 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
        <p className="text-sm font-semibold text-[#b91c1c]">Unexpected Error</p>
        <h1 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          Something went wrong while loading this page
        </h1>
        <p className="text-[15px] text-[#525866] leading-relaxed">
          Please retry loading the view or jump back to our FPS checker and device database.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white text-[15px] font-medium cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-[#0b0c0e] text-[15px] font-medium"
          >
            Go Home
          </Link>
          <Link
            href="/devices"
            className="px-5 py-2.5 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-[#0b0c0e] text-[15px] font-medium"
          >
            Browse Devices
          </Link>
        </div>
      </div>
    </div>
  );
}
