import { ImageResponse } from 'next/og';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES } from '@/lib/games';

export const alt = 'PUBGFrames — Multi-Game Mobile FPS & Hardware Telemetry Database';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#111317',
          color: '#ffffff',
          padding: '64px 72px',
          fontFamily: 'sans-serif'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
            <rect x="2" y="2" width="60" height="60" rx="16" fill="#0d1017" />
            <rect x="3" y="3" width="58" height="58" rx="15" stroke="#2e3852" strokeWidth="2" />
            <path d="M 18.56 47.44 A 19 19 0 1 1 45.44 47.44" stroke="#232b3e" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 18.56 47.44 A 19 19 0 0 1 39.2 16.4" stroke="#2563eb" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 46.2 21.3 A 19 19 0 0 1 45.44 47.44" stroke="#34d399" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="32" y1="34" x2="43.5" y2="24.6" stroke="#ffffff" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="32" cy="34" r="5" fill="#ffffff" />
            <circle cx="32" cy="34" r="2.2" fill="#1f2de6" />
          </svg>
          <div style={{ display: 'flex', fontSize: '32px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            <span>PUBG</span>
            <span style={{ color: '#60a5fa' }}>Frames</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '940px' }}>
          <div style={{ fontSize: '60px', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
            {`Check Mobile Gaming FPS Across ${GAMES.length} Competitive Titles`}
          </div>
          <div style={{ fontSize: '26px', color: '#c5cbd4', lineHeight: 1.4 }}>
            {`Verified PUBG Mobile profiles + Hardware-Based FPS, thermal curves & stability ratings across ${DEVICES_DATA.length.toLocaleString()} smartphones & tablets.`}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '28px', fontSize: '22px', color: '#93c5fd', fontWeight: 600 }}>
          <span>60 / 90 / 120 FPS</span>
          <span>•</span>
          <span>Thermal Throttling Curves</span>
          <span>•</span>
          <span>Hardware Gyro Audit</span>
          <span>•</span>
          <span>Compare Specs</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
