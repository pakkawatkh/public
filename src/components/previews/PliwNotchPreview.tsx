import { useState } from 'react';

export interface PliwNotchPreviewProps {
  mode?: 'full' | 'compact';
}

type NotchTab = 'finder' | 'shelf' | 'photos';

const FILES = [
  { name: 'Q4-Deck.key', meta: '14.2 MB · Today', icon: '📄' },
  { name: 'Hero-Shot.png', meta: '3.8 MB · Yesterday', icon: '🖼️' },
  { name: 'Demo-Clip.mp4', meta: '28.6 MB · 2 days ago', icon: '🎬' },
  { name: 'Assets', meta: 'Folder · 12 items', icon: '📁' },
];

export function PliwNotchPreview({ mode = 'full' }: PliwNotchPreviewProps) {
  const [tab, setTab] = useState<NotchTab>('finder');
  const [shelfCount, setShelfCount] = useState(2);

  const isCompact = mode === 'compact';

  return (
    <div
      style={{
        width: '100%',
        height: isCompact ? 186 : 320,
        background: 'linear-gradient(145deg, #0b1020 0%, #141c32 100%)',
        borderRadius: isCompact ? 14 : 20,
        padding: isCompact ? 12 : 20,
        color: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div
        style={{
          width: isCompact ? '96%' : 440,
          background: '#05070c',
          borderRadius: '0 0 20px 20px',
          border: '1px solid rgba(255,255,255,0.12)',
          borderTop: 'none',
          padding: isCompact ? '10px 12px' : '14px 16px',
          boxShadow: '0 18px 40px rgba(0,0,0,0.55)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['finder', 'shelf', 'photos'] as NotchTab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                style={{
                  border: 'none',
                  cursor: 'pointer',
                  padding: isCompact ? '3px 8px' : '4px 10px',
                  borderRadius: 999,
                  fontSize: isCompact ? 10.5 : 11.5,
                  fontWeight: 600,
                  background: tab === t ? 'rgba(99,102,241,0.32)' : 'rgba(255,255,255,0.07)',
                  color: tab === t ? '#e0e7ff' : 'rgba(248,250,252,0.7)',
                }}
              >
                {t === 'finder' ? 'Finder' : t === 'shelf' ? `Shelf (${shelfCount})` : 'Photos'}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 10.5, color: 'rgba(148,163,184,0.85)', fontWeight: 600 }}>
            Pliw Notch
          </span>
        </div>

        {tab === 'finder' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {FILES.slice(0, isCompact ? 3 : 4).map((f) => (
              <div
                key={f.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: isCompact ? '5px 8px' : '7px 10px',
                  borderRadius: 9,
                  background: 'rgba(255,255,255,0.05)',
                  fontSize: isCompact ? 11 : 12,
                }}
              >
                <span>
                  {f.icon} <strong style={{ fontWeight: 600 }}>{f.name}</strong>
                </span>
                <span style={{ fontSize: 10.5, color: 'rgba(148,163,184,0.85)' }}>{f.meta}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'shelf' && (
          <div
            style={{
              padding: isCompact ? 12 : 20,
              borderRadius: 12,
              border: '1px dashed rgba(129,140,248,0.45)',
              background: 'rgba(99,102,241,0.08)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: isCompact ? 11.5 : 13, fontWeight: 600, marginBottom: 6 }}>
              {shelfCount} Staged Files Ready to Drag or AirDrop
            </div>
            <button
              type="button"
              onClick={() => setShelfCount((c) => (c >= 5 ? 1 : c + 1))}
              style={{
                border: 'none',
                borderRadius: 8,
                padding: '5px 12px',
                fontSize: 11,
                fontWeight: 600,
                background: '#6366f1',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              + Drop Sample File
            </button>
          </div>
        )}

        {tab === 'photos' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {['#38bdf8', '#818cf8', '#34d399', '#fb7185'].map((c, idx) => (
              <div
                key={idx}
                style={{
                  height: isCompact ? 54 : 88,
                  borderRadius: 10,
                  background: `linear-gradient(135deg, ${c}, #1e293b)`,
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 6,
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                IMG_0{idx + 1}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PliwNotchPreview;
