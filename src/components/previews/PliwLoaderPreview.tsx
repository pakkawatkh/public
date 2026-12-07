import { useState } from 'react';

export type PreviewMode = 'compact' | 'full';

export interface PliwLoaderPreviewProps {
  mode?: PreviewMode;
}

const QUALITIES = [
  { id: '2160p', label: '2160p (4K)', size: '437 MB', rate: '24.8 MB/s', eta: '12s' },
  { id: '1080p', label: '1080p HD', size: '63.4 MB', rate: '18.2 MB/s', eta: '3s' },
  { id: 'mp3', label: 'Audio MP3', size: '8.4 MB', rate: '14.5 MB/s', eta: '1s' },
];

export function PliwLoaderPreview({ mode = 'full' }: PliwLoaderPreviewProps) {
  const isCompact = mode === 'compact';
  const [selectedQuality, setSelectedQuality] = useState(QUALITIES[0]);
  const [speedLimited, setSpeedLimited] = useState(false);
  const [paused, setPaused] = useState(false);

  const segments = [100, 92, 78, 84, 65, 71, 58, 49];
  const displayedRate = paused ? 'Paused' : speedLimited ? '2.0 MB/s' : selectedQuality.rate;
  const displayedEta = paused ? '—' : speedLimited ? '1m 42s' : selectedQuality.eta;

  return (
    <div
      style={{
        width: '100%',
        borderRadius: isCompact ? 16 : 20,
        background: 'linear-gradient(145deg, #0b1220 0%, #10203a 55%, #0f172a 100%)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: isCompact ? 14 : 24,
        color: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
        boxShadow: '0 18px 40px rgba(0, 0, 0, 0.28)',
      }}
    >
      <div
        style={{
          maxWidth: isCompact ? '100%' : 430,
          margin: '0 auto',
          borderRadius: 14,
          background: 'rgba(22, 27, 38, 0.94)',
          border: '1px solid rgba(255,255,255,0.12)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: isCompact ? '10px 12px' : '12px 14px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 55%, #1e3a8a 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-hidden="true"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v11" />
                <path d="M7 11l5 5 5-5" />
                <path d="M5 20h14" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.15 }}>Pliw Loader</div>
              <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.55)' }}>
                {paused ? 'Paused — resumable checkpoint saved' : '8x Multi-Segment Accelerator'}
              </div>
            </div>
          </div>

          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: paused ? '#fbbf24' : '#38bdf8',
            }}
          >
            74%
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: isCompact ? 12 : 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Quality pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {QUALITIES.map((q) => {
              const active = selectedQuality.id === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedQuality(q)}
                  style={{
                    border: '1px solid',
                    borderColor: active ? 'rgba(56,189,248,0.65)' : 'rgba(255,255,255,0.12)',
                    background: active ? 'rgba(14,165,233,0.22)' : 'rgba(255,255,255,0.05)',
                    color: active ? '#e0f2fe' : 'rgba(255,255,255,0.72)',
                    borderRadius: 999,
                    padding: '4px 9px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {q.label}
                </button>
              );
            })}
          </div>

          {/* 8-segment progress bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 3 }}>
            {segments.map((pct, i) => (
              <div
                key={i}
                style={{
                  height: 7,
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.12)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: paused ? '#f59e0b' : 'linear-gradient(90deg, #38bdf8, #2563eb)',
                    borderRadius: 3,
                  }}
                />
              </div>
            ))}
          </div>

          {/* Fixed-width stats row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px 12px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: 8,
              padding: '8px 10px',
              fontSize: 11.5,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <div>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Size: </span>
              <strong>{selectedQuality.size}</strong>
            </div>
            <div>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Rate: </span>
              <strong style={{ color: '#38bdf8' }}>{displayedRate}</strong>
            </div>
            <div>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>ETA: </span>
              <strong>{displayedEta}</strong>
            </div>
            <div>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Bridge: </span>
              <strong style={{ color: '#4ade80' }}>Chrome Ready</strong>
            </div>
          </div>

          {/* Controls */}
          {!isCompact && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 2 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, cursor: 'pointer', color: 'rgba(255,255,255,0.8)' }}>
                <input
                  type="checkbox"
                  checked={speedLimited}
                  onChange={(e) => setSpeedLimited(e.target.checked)}
                />
                Speed Limiter (2 MB/s)
              </label>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                style={{
                  border: 'none',
                  borderRadius: 7,
                  padding: '5px 12px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  background: paused ? '#2563eb' : 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                {paused ? 'Resume' : 'Pause'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PliwLoaderPreview;
