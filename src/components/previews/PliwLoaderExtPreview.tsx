import { useState } from 'react';

export type PreviewMode = 'compact' | 'full';

export interface PliwLoaderExtPreviewProps {
  mode?: PreviewMode;
}

const STREAM_OPTIONS = [
  { id: '2160p', label: 'Video 2160p (4K)', badge: '437 MB' },
  { id: '1080p', label: 'Video 1080p (Full HD)', badge: '63.4 MB' },
  { id: '720p', label: 'Video 720p (HD)', badge: '35.5 MB' },
  { id: 'mp3', label: 'Audio Only (MP3)', badge: 'MP3' },
];

export function PliwLoaderExtPreview({ mode = 'full' }: PliwLoaderExtPreviewProps) {
  const isCompact = mode === 'compact';
  const [menuOpen, setMenuOpen] = useState(true);
  const [sentLabel, setSentLabel] = useState<string | null>(null);

  const visibleOptions = isCompact ? STREAM_OPTIONS.slice(0, 3) : STREAM_OPTIONS;

  return (
    <div
      style={{
        width: '100%',
        borderRadius: isCompact ? 16 : 20,
        background: 'linear-gradient(145deg, #0b1220 0%, #0f2544 55%, #0f172a 100%)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: isCompact ? 14 : 24,
        color: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
        boxShadow: '0 18px 40px rgba(0, 0, 0, 0.28)',
      }}
    >
      <div
        style={{
          maxWidth: isCompact ? '100%' : 420,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
        }}
      >
        {/* Floating Draggable Pill */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 58%, #1d4ed8 100%)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.34)',
            borderRadius: 999,
            padding: '7px 13px',
            fontSize: 12.5,
            fontWeight: 700,
            boxShadow: '0 8px 24px rgba(37, 99, 235, 0.45)',
            cursor: 'pointer',
          }}
        >
          <span style={{ opacity: 0.72, fontSize: 11 }}>⋮⋮</span>
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.22)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
            }}
          >
            ↓
          </span>
          <span>Pliw Loader • Download</span>
        </button>

        {/* Pre-fetched Instant Quality Dropdown */}
        {menuOpen && (
          <div
            style={{
              width: isCompact ? '100%' : 285,
              borderRadius: 13,
              background: 'rgba(16, 20, 30, 0.97)',
              border: '1px solid rgba(56,189,248,0.28)',
              padding: 6,
              boxShadow: '0 14px 36px rgba(0,0,0,0.48)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            {visibleOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSentLabel(opt.label)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  background: sentLabel === opt.label ? 'rgba(14,165,233,0.22)' : 'transparent',
                  border: 'none',
                  borderRadius: 8,
                  padding: '8px 10px',
                  color: '#f8fafc',
                  fontSize: 12,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{opt.label}</span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'rgba(14,165,233,0.25)',
                    color: '#7dd3fc',
                  }}
                >
                  {opt.badge}
                </span>
              </button>
            ))}
          </div>
        )}

        {sentLabel && (
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#4ade80',
              background: 'rgba(16,20,30,0.9)',
              border: '1px solid rgba(74,222,128,0.3)',
              borderRadius: 8,
              padding: '5px 10px',
            }}
          >
            Sent "{sentLabel}" to Pliw Loader desktop app
          </div>
        )}
      </div>
    </div>
  );
}

export default PliwLoaderExtPreview;
