import { useState } from 'react';

export interface PliwThermalPreviewProps {
  mode?: 'full' | 'compact';
}

type FanPreset = 'auto' | 'quiet' | 'cool' | 'max';

const PRESETS: Record<FanPreset, { label: string; tempC: number; rpm: number; mood: string; color: string }> = {
  auto: { label: 'Auto', tempC: 54, rpm: 1850, mood: 'Cool', color: '#38bdf8' },
  quiet: { label: 'Quiet', tempC: 62, rpm: 1400, mood: 'Warm', color: '#fbbf24' },
  cool: { label: 'Cool', tempC: 48, rpm: 3400, mood: 'Chilled', color: '#34d399' },
  max: { label: 'Max', tempC: 42, rpm: 5600, mood: 'Freezing', color: '#60a5fa' },
};

export function PliwThermalPreview({ mode = 'full' }: PliwThermalPreviewProps) {
  const [preset, setPreset] = useState<FanPreset>('auto');
  const current = PRESETS[preset];
  const isCompact = mode === 'compact';

  return (
    <div
      style={{
        width: '100%',
        height: isCompact ? 186 : 320,
        background: 'linear-gradient(145deg, #09131f 0%, #102438 100%)',
        borderRadius: isCompact ? 14 : 20,
        padding: isCompact ? 12 : 20,
        color: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: isCompact ? 12 : 14, fontWeight: 700 }}>Pliw Thermal</div>
          <div style={{ fontSize: 10.5, color: 'rgba(148,163,184,0.9)' }}>
            SMC Sensors · Yeti Mood: {current.mood}
          </div>
        </div>
        <div
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.08)',
            color: current.color,
            fontSize: isCompact ? 12 : 14,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {current.tempC}.0°C
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {[
          { label: 'CPU', value: `${current.tempC}°C` },
          { label: 'GPU', value: `${current.tempC - 5}°C` },
          { label: 'Fan', value: `${current.rpm} RPM` },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              padding: isCompact ? '8px 6px' : '12px 10px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ fontSize: 10, color: 'rgba(148,163,184,0.85)', fontWeight: 600 }}>{item.label}</div>
            <div style={{ fontSize: isCompact ? 12 : 15, fontWeight: 700, marginTop: 2 }}>{item.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        {(Object.keys(PRESETS) as FanPreset[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setPreset(key)}
            style={{
              flex: 1,
              border: 'none',
              borderRadius: 8,
              padding: isCompact ? '5px 0' : '7px 0',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
              background: preset === key ? current.color : 'rgba(255,255,255,0.08)',
              color: preset === key ? '#09131f' : '#e2e8f0',
            }}
          >
            {PRESETS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default PliwThermalPreview;
