'use client';

import Link from 'next/link';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES } from '@/lib/games';
import { soundEffects } from '@/utils/soundEffects';

export const FeatureCards = () => {
  const pillars = [
    {
      title: `Preset caps across all ${GAMES.length} games`,
      detail: 'Smooth, Low, Balanced, HD, and Ultra presets evaluated with FPS range, stability, and frame-time cost per chipset.',
      href: '/games',
      linkLabel: 'Explore all games'
    },
    {
      title: '60-minute thermal throttling curves',
      detail: 'Simulate temperature rise, throttling drop percentage, and hourly battery drain over extended ranked sessions for every game.',
      href: '/fps-checker',
      linkLabel: 'Open FPS calculator'
    },
    {
      title: 'Hardware gyroscope & cooling checks',
      detail: 'Verify physical MEMS gyro sensors, vapor chambers, active fans, and bypass charging before choosing a phone.',
      href: '/devices',
      linkLabel: 'Browse all devices'
    },
    {
      title: 'Side-by-side multi-game comparison',
      detail: `Compare any two of our ${DEVICES_DATA.length.toLocaleString()} devices head-to-head across FPS charts, stability, thermals, and specs for any title.`,
      href: '/compare',
      linkLabel: 'Compare phones'
    }
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-4 space-y-2 reveal-on-scroll">
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
            What every benchmark covers
          </h2>
          <p className="text-base text-[#0b0c0e] leading-relaxed">
            Clear, honest telemetry focused on what decides frame stability during heavy teamfights and final circles across all {GAMES.length} supported titles.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-6 sm:space-y-8">
          {pillars.map((item, idx) => (
            <div
              key={idx}
              className="reveal-on-scroll flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ transitionDelay: `${idx * 35}ms` }}
            >
              <div className="space-y-1 max-w-[50ch]">
                <h3 className="text-xl font-semibold text-[#0b0c0e] tracking-tight">
                  {item.title}
                </h3>
                <p className="text-base text-[#3d4350] leading-relaxed">
                  {item.detail}
                </p>
              </div>

              <Link
                href={item.href}
                onClick={() => soundEffects.playClick()}
                className="text-base font-medium text-[#1f2de6] hover:underline shrink-0"
              >
                {item.linkLabel}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
