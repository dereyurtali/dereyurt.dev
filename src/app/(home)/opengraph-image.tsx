import { ImageResponse } from 'next/og';

// Share card for the home page: same light Kumo card as /healthtech's, one line, the name.
// Uses the font bundled with next/og (one regular weight), so no network fetch at build.
export const alt = 'Ali Dereyurt — I build AI systems and take them to production.';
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
            'radial-gradient(circle at 30% 0%, #d6e5ff 0%, rgba(251,251,251,0) 50%), radial-gradient(circle at 100% 30%, #e4edff 0%, rgba(251,251,251,0) 40%)',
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
              background: '#ffffff',
              border: '1px solid #e2e2e2',
              color: '#3f3f46',
              fontSize: 24,
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 999, background: '#0f6b3f' }} />
            Computer Engineer · Istanbul
          </div>
        </div>

        <div style={{ display: 'flex', fontSize: 84, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1000 }}>
          I build AI systems and take them to production.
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
