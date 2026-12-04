'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Animates `.reveal-on-scroll` elements on scroll using the Web Animations API
 * without mutating DOM `class` or `style` attributes during or after hydration.
 */
export function MotionObserver() {
  const pathname = usePathname();
  const revealedRef = useRef<WeakSet<Element>>(new WeakSet());

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const elements = Array.from(document.querySelectorAll('.reveal-on-scroll'));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target;
          observer.unobserve(target);
          if (revealedRef.current.has(target)) continue;
          revealedRef.current.add(target);
          if (typeof target.animate === 'function') {
            target.animate(
              [
                { transform: 'translate3d(0, 10px, 0)' },
                { transform: 'translate3d(0, 0, 0)' }
              ],
              { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
          }
        }
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0.01 }
    );

    const viewportThreshold = window.innerHeight * 0.95;
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportThreshold) {
        revealedRef.current.add(el);
      } else {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
