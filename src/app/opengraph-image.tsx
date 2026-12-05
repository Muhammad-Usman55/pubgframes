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
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#1f2de6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '22px'
            }}
          >
            PF
          </div>
          <span style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            PUBGFrames
          </span>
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
