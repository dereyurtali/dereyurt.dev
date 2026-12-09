import { ImageResponse } from 'next/og';

// Share card for chat apps (WhatsApp, LinkedIn): light ground, one title, one line, the name.
// Same palette as the page (AirMed Kumo); no hospital name, no screenshots.
// Uses the font bundled with next/og (one regular weight), so no network fetch at build.
export const alt = 'Health tech I build — Ali Dereyurt';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#fbfbfb',
          backgroundImage:
            'radial-gradient(circle at 8% 0%, #d6e5ff 0%, rgba(251,251,251,0) 45%), radial-gradient(circle at 100% 60%, #ece7ff 0%, rgba(251,251,251,0) 40%), radial-gradient(circle at 45% 120%, #dff4e9 0%, rgba(251,251,251,0) 45%)',
          color: '#18181b',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 18px',
              borderRadius: 999,
              border: '1px solid #b4dfc8',
              background: '#e9f5ef',
              color: '#0f6b3f',
              fontSize: 24,
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 999, background: '#0f6b3f' }} />
            Live at an international eye hospital
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 100, letterSpacing: -2, lineHeight: 1.02 }}>Health tech I build</div>
          <div style={{ fontSize: 36, color: '#3f3f46', maxWidth: 900, lineHeight: 1.3 }}>
            Hospital software and an AI patient assistant, running every day.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 34 }}>Ali Dereyurt</div>
          <div style={{ display: 'flex', width: 120, height: 6, borderRadius: 999, background: '#056dff' }} />
        </div>
      </div>
    ),
    size
  );
}
