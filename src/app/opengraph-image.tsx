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
          <svg width="52" height="52" viewBox="0 0 40 40" fill="none">
            <rect x="2" y="2" width="36" height="36" rx="10" fill="#1f2de6" />
            <rect x="2.75" y="2.75" width="34.5" height="34.5" rx="9.25" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" />
            <path
              d="M9 14.5V10.5A1.5 1.5 0 0 1 10.5 9h4M25.5 9h4A1.5 1.5 0 0 1 31 10.5v4M9 25.5v4A1.5 1.5 0 0 0 10.5 31h4M25.5 31h4A1.5 1.5 0 0 0 31 29.5v-4"
              stroke="#ffffff"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="12.5" y="21.5" width="3.6" height="5.5" rx="1.5" fill="#ffffff" fillOpacity="0.68" />
            <rect x="18.2" y="17.5" width="3.6" height="9.5" rx="1.5" fill="#ffffff" fillOpacity="0.92" />
            <rect x="23.9" y="13" width="3.6" height="14" rx="1.5" fill="#34d399" />
          </svg>
          <div style={{ display: 'flex', fontSize: '32px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            <span>PUBG</span>
            <span style={{ color: '#93c5fd' }}>Frames</span>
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
