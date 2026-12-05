import { ImageResponse } from 'next/og';

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #dc2626, #7f1d1d)',
          color: 'white',
          fontSize: 120,
          fontWeight: 800,
        }}
      >
        N
      </div>
    ),
    { width: 192, height: 192 },
  );
}