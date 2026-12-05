import Link from 'next/link';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES } from '@/lib/games';

export const StatsTrustBar = () => {
  const totalDevices = DEVICES_DATA.length;
  const totalCombinations = DEVICES_DATA.length * GAMES.reduce((sum, g) => sum + g.presets.length * g.modes.length, 0);

  const count120 = DEVICES_DATA.filter((d) => !d.isUnsupportedHardware && d.maxSupportedFps >= 120).length;
  const count90 = DEVICES_DATA.filter((d) => !d.isUnsupportedHardware && d.maxSupportedFps === 90).length;
  const count60 = DEVICES_DATA.filter((d) => !d.isUnsupportedHardware && d.maxSupportedFps === 60).length;
  const countHwGyro = DEVICES_DATA.filter((d) => d.gyroscope.toLowerCase().includes('hardware')).length;

  const tierRows = [
    { label: '120 FPS Flagship & Gaming Tier', count: count120, pct: Math.round((count120 / totalDevices) * 100), color: 'bg-[#3b82f6]' },
    { label: '90 FPS High-Refresh Mid-Range', count: count90, pct: Math.round((count90 / totalDevices) * 100), color: 'bg-[#22c55e]' },
    { label: '60 FPS Mainstream Tier', count: count60, pct: Math.round((count60 / totalDevices) * 100), color: 'bg-[#f59e0b]' },
    { label: 'Physical Hardware Gyroscope', count: countHwGyro, pct: Math.round((countHwGyro / totalDevices) * 100), color: 'bg-[#a855f7]' }
  ];

  const verifiedMetrics = [
    {
      figure: totalDevices.toLocaleString(),
      label: 'Phones & tablets indexed',
      detail: 'Flagships, gaming slates & everyday budget smartphones'
    },
    {
      figure: `${GAMES.length}`,
      label: 'Supported mobile games',
      detail: 'FPS meters, preset cards, thermal sliders & phone comparisons'
    },
    {
      figure: totalCombinations.toLocaleString(),
      label: 'Preset & mode profiles',
      detail: 'Graphics quality scaling mapped per SoC, GPU & RAM tier'
    },
    {
      figure: '0%',
      label: 'Account ban risk',
      detail: 'Pure hardware telemetry. Zero APK edits or third-party GFX tools'
    }
  ];

  return (
    <section className="w-full bg-[#111317] text-[#eef0f3] py-10 sm:py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Ledger Figures */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            <h2 className="reveal-on-scroll text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-white leading-tight max-w-[26ch]">
              Modeled across {totalDevices.toLocaleString()} smartphones and {GAMES.length} top mobile games.
            </h2>

            <div className="grid grid-cols-2 gap-x-5 sm:gap-x-8 gap-y-6">
              {verifiedMetrics.map((stat, idx) => (
                <div
                  key={idx}
                  className="reveal-on-scroll space-y-1"
                  style={{ transitionDelay: `${idx * 35}ms` }}
                >
                  <div className="text-[28px] sm:text-[36px] font-semibold text-white tabular-nums leading-none">
                    {stat.figure}
                  </div>
                  <div className="text-sm sm:text-base font-medium text-white pt-1">
                    {stat.label}
                  </div>
                  <p className="text-sm sm:text-base text-[#c5cbd4]">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Catalog Hardware Distribution Breakdown */}
          <div className="lg:col-span-5 reveal-on-scroll">
            <div className="rounded-lg bg-[#1a1d24] border border-[#272c38] p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    Hardware Capability Spread
                  </h3>
                  <p className="text-xs sm:text-sm text-[#c5cbd4]">
                    Live distribution across catalog devices
                  </p>
                </div>
                <Link
                  href="/devices"
                  className="text-xs font-semibold text-[#93c5fd] hover:text-white shrink-0"
                >
                  Filter DB →
                </Link>
              </div>

              <div className="space-y-4">
                {tierRows.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm tabular-nums">
                      <span className="text-[#eef0f3] font-medium">{row.label}</span>
                      <span className="text-[#c5cbd4]">
                        {row.count.toLocaleString()} ({row.pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#2a303d] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${Math.max(4, row.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
