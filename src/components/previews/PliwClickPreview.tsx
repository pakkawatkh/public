import { useState } from 'react';
import styles from './previews.module.css';

export type PreviewMode = 'compact' | 'full';

export interface PliwClickPreviewProps {
  mode?: PreviewMode;
}

type PreviewTab = 'edges' | 'autoscroll';
type TrackpadEdgeId = 'right' | 'left' | 'top' | 'bottom';
type FingerSlot = 1 | 2;
type DirectionPreset = 'up' | 'down' | 'left' | 'right' | 'idle';
type ScrollMode = '360' | 'vertical';
type TargetContext = 'page' | 'link' | 'editor';

const DEADZONE = 14;
const QUICK_FINGERS = [2, 3, 4, 5] as const;
const ALL_FINGERS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const EDGE_ACTIONS: Record<FingerSlot, Record<TrackpadEdgeId, { name: string; unit: string }>> = {
  1: {
    right: { name: 'Volume', unit: '%' },
    left: { name: 'Brightness', unit: '%' },
    top: { name: 'Key Backlight', unit: '%' },
    bottom: { name: 'Back / Forward', unit: 'nav' },
  },
  2: {
    right: { name: 'Media Track', unit: 'nav' },
    left: { name: 'Zoom', unit: '%' },
    top: { name: 'Switch Tab', unit: 'nav' },
    bottom: { name: 'Back / Forward', unit: 'nav' },
  },
};

const DIRECTION_VECTORS: Record<DirectionPreset, { dx: number; dy: number; label: string }> = {
  up: { dx: 0, dy: -40, label: '↑' },
  down: { dx: 0, dy: 40, label: '↓' },
  left: { dx: -40, dy: 0, label: '←' },
  right: { dx: 40, dy: 0, label: '→' },
  idle: { dx: 0, dy: 0, label: 'Idle' },
};

function describeAngle(rad: number): string {
  const deg = (rad * 180) / Math.PI;
  if (deg >= -22.5 && deg < 22.5) return '→';
  if (deg >= 22.5 && deg < 67.5) return '↘';
  if (deg >= 67.5 && deg < 112.5) return '↓';
  if (deg >= 112.5 && deg < 157.5) return '↙';
  if (deg >= -67.5 && deg < -22.5) return '↗';
  if (deg >= -112.5 && deg < -67.5) return '↑';
  if (deg >= -157.5 && deg < -112.5) return '↖';
  return '←';
}

export function PliwClickPreview({ mode = 'full' }: PliwClickPreviewProps) {
  const isCompact = mode === 'compact';
  const [activeTab, setActiveTab] = useState<PreviewTab>('edges');

  // Edge Sliders preview state
  const [selectedEdge, setSelectedEdge] = useState<TrackpadEdgeId>('right');
  const [fingerSlot, setFingerSlot] = useState<FingerSlot>(1);
  const [edgeZonePct, setEdgeZonePct] = useState<number>(6);
  const [isSlidingEdge, setIsSlidingEdge] = useState<boolean>(false);
  const [edgeValues, setEdgeValues] = useState<Record<TrackpadEdgeId, number>>({
    right: 68,
    left: 74,
    top: 50,
    bottom: 50,
  });
  const [navFeedback, setNavFeedback] = useState<string>('Mouse Side Forward');

  // Autoscroll preview state
  const [vector, setVector] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 40 });
  const [scrollMode, setScrollMode] = useState<ScrollMode>('360');
  const [speed, setSpeed] = useState<number>(1.0);
  const [fingers, setFingers] = useState<number>(3);
  const [smartProtection, setSmartProtection] = useState<boolean>(true);
  const [targetContext, setTargetContext] = useState<TargetContext>('page');

  const isPassthrough = smartProtection && targetContext !== 'page';
  const dist = Math.hypot(vector.dx, vector.dy);
  const effectiveDx = scrollMode === 'vertical' ? 0 : vector.dx;
  const effectiveDy = vector.dy;
  const effectiveDist = scrollMode === 'vertical' ? Math.abs(effectiveDy) : dist;
  const orbActive = !isPassthrough && effectiveDist >= DEADZONE;
  const rad = Math.atan2(effectiveDy, effectiveDx);

  const orbitRadius = isCompact ? 11.5 : 13;
  const chevronX = orbActive ? Math.cos(rad) * orbitRadius : 0;
  const chevronY = orbActive ? Math.sin(rad) * orbitRadius : 0;
  const chevronDeg = orbActive ? (rad * 180) / Math.PI + 90 : 0;

  const pageShiftX = orbActive ? Math.max(-18, Math.min(18, -Math.cos(rad) * 8 * speed)) : 0;
  const pageShiftY = orbActive ? Math.max(-18, Math.min(18, -Math.sin(rad) * 8 * speed)) : 0;

  const currentAction = EDGE_ACTIONS[fingerSlot][selectedEdge];
  const currentValue = edgeValues[selectedEdge];

  const handleEdgeSurfacePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const band = Math.max(0.06, (edgeZonePct / 100) * 1.45);
    const bandY = Math.min(0.32, band * 1.55);

    let hitEdge: TrackpadEdgeId | null = null;
    if (x >= 1 - band) hitEdge = 'right';
    else if (x <= band) hitEdge = 'left';
    else if (y <= bandY) hitEdge = 'top';
    else if (y >= 1 - bandY) hitEdge = 'bottom';

    if (!hitEdge) {
      setIsSlidingEdge(false);
      return;
    }

    setSelectedEdge(hitEdge);
    setIsSlidingEdge(true);
    const pct =
      hitEdge === 'left' || hitEdge === 'right'
        ? Math.round((1 - y) * 100)
        : Math.round(x * 100);
    setEdgeValues((prev) => ({ ...prev, [hitEdge]: pct }));

    const action = EDGE_ACTIONS[fingerSlot][hitEdge];
    if (action.unit === 'nav') {
      const forward = pct >= 50;
      if (action.name === 'Back / Forward') {
        setNavFeedback(forward ? 'Mouse Side Forward →' : '← Mouse Side Back');
      } else if (action.name === 'Media Track') {
        setNavFeedback(forward ? 'Next Track ⏭' : '⏮ Previous Track');
      } else {
        setNavFeedback(forward ? 'Next Tab →' : '← Previous Tab');
      }
    }
  };

  const handleNudgeEdge = (delta: number) => {
    setIsSlidingEdge(true);
    setEdgeValues((prev) => ({
      ...prev,
      [selectedEdge]: Math.max(0, Math.min(100, prev[selectedEdge] + delta)),
    }));
    if (currentAction.unit === 'nav') {
      const forward = delta > 0;
      if (currentAction.name === 'Back / Forward') {
        setNavFeedback(forward ? 'Mouse Side Forward →' : '← Mouse Side Back');
      } else if (currentAction.name === 'Media Track') {
        setNavFeedback(forward ? 'Next Track ⏭' : '⏮ Previous Track');
      } else {
        setNavFeedback(forward ? 'Next Tab →' : '← Previous Tab');
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setVector({ dx, dy });
  };

  const handleDirectionClick = (dir: DirectionPreset) => {
    const v = DIRECTION_VECTORS[dir];
    setVector({ dx: v.dx, dy: v.dy });
  };

  const statusText = isPassthrough
    ? targetContext === 'link'
      ? 'Native Passthrough · Link protected'
      : 'Native Passthrough · App ignored'
    : orbActive
      ? `Scrolling ${describeAngle(rad)} · ${speed.toFixed(1)}x`
      : 'Deadzone · Idle';

  const padWidth = isCompact ? 228 : 264;
  const padHeight = Math.round(padWidth / 1.55);
  const bandPx = Math.max(6, Math.round((padWidth * edgeZonePct) / 100));

  return (
    <div className={`${styles.pvWindow} ${isCompact ? styles.pvCompact : styles.pvFull}`}>
      <div className={styles.pvBar}>
        <div className={styles.pvDots} aria-hidden="true">
          <span className={`${styles.pvDot} ${styles.pvDotClose}`} />
          <span className={`${styles.pvDot} ${styles.pvDotMin}`} />
          <span className={`${styles.pvDot} ${styles.pvDotMax}`} />
        </div>
        <span className={styles.pvBarTitle}>Pliw Pad · Edge Sliders & Autoscroll</span>
        <span className={`${styles.statusBadge} ${styles.tabular}`}>
          {activeTab === 'edges'
            ? isSlidingEdge
              ? 'Cursor Locked'
              : `${fingerSlot}F Mode`
            : `${fingers} Fingers`}
        </span>
      </div>

      <div className={styles.pvBody}>
        <div className={styles.pillRow} style={{ marginBottom: 8 }}>
          <button
            type="button"
            aria-pressed={activeTab === 'edges'}
            className={`${styles.pillBtn} ${activeTab === 'edges' ? styles.pillBtnActive : ''}`}
            onClick={() => setActiveTab('edges')}
          >
            4-Edge Sliders
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'autoscroll'}
            className={`${styles.pillBtn} ${activeTab === 'autoscroll' ? styles.pillBtnActive : ''}`}
            onClick={() => setActiveTab('autoscroll')}
          >
            360° Autoscroll
          </button>
        </div>

        {activeTab === 'edges' ? (
          <>
            <div
              className={styles.clickStage}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: isCompact ? '10px 8px' : '14px 12px',
              }}
            >
              <div className={styles.clickStageHud}>
                <span className={styles.clickHudBadge}>
                  {currentAction.unit === 'nav'
                    ? `${currentAction.name}: ${navFeedback}`
                    : `${currentAction.name}: ${currentValue}%`}
                </span>
                <span className={styles.clickHudBadge}>
                  {isSlidingEdge ? 'Cursor Locked' : `Zone ${edgeZonePct}%`}
                </span>
              </div>

              <div
                onPointerMove={handleEdgeSurfacePointer}
                onPointerDown={handleEdgeSurfacePointer}
                onPointerLeave={() => setIsSlidingEdge(false)}
                aria-label="Interactive MacBook trackpad edge slider preview"
                style={{
                  position: 'relative',
                  width: padWidth,
                  height: padHeight,
                  borderRadius: 14,
                  background: 'rgba(255, 255, 255, 0.85)',
                  border: '1.5px solid rgba(14, 116, 144, 0.28)',
                  overflow: 'hidden',
                  cursor: isSlidingEdge ? 'ns-resize' : 'pointer',
                  userSelect: 'none',
                  touchAction: 'none',
                  marginTop: 14,
                }}
              >
                {/* Uniform physical edge bands on all 4 sides */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: bandPx,
                    background:
                      selectedEdge === 'left'
                        ? 'rgba(6, 182, 212, 0.42)'
                        : 'rgba(6, 182, 212, 0.16)',
                    transition: 'width 0.2s ease, background 0.15s ease',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: bandPx,
                    background:
                      selectedEdge === 'right'
                        ? 'rgba(6, 182, 212, 0.42)'
                        : 'rgba(6, 182, 212, 0.16)',
                    transition: 'width 0.2s ease, background 0.15s ease',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: bandPx,
                    background:
                      selectedEdge === 'top'
                        ? 'rgba(37, 99, 235, 0.36)'
                        : 'rgba(37, 99, 235, 0.14)',
                    transition: 'height 0.2s ease, background 0.15s ease',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: bandPx,
                    background:
                      selectedEdge === 'bottom'
                        ? 'rgba(37, 99, 235, 0.36)'
                        : 'rgba(37, 99, 235, 0.14)',
                    transition: 'height 0.2s ease, background 0.15s ease',
                  }}
                />

                {/* Dashed safe center area */}
                <div
                  style={{
                    position: 'absolute',
                    inset: bandPx,
                    borderRadius: 6,
                    border: '1px dashed rgba(14, 116, 144, 0.32)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    pointerEvents: 'none',
                    transition: 'inset 0.2s ease',
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 600, color: '#0f172a' }}>
                    Slide any edge ({fingerSlot}F)
                  </span>
                  {currentAction.unit === '%' ? (
                    <div
                      style={{
                        width: '68%',
                        height: 6,
                        borderRadius: 99,
                        background: 'rgba(15, 23, 42, 0.12)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${currentValue}%`,
                          height: '100%',
                          borderRadius: 99,
                          background: 'linear-gradient(90deg, #06b6d4, #2563eb)',
                          transition: 'width 0.1s ease',
                        }}
                      />
                    </div>
                  ) : (
                    <span style={{ fontSize: 10, color: '#0e7490', fontWeight: 600 }}>
                      {navFeedback}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.clickControls}>
              <div className={styles.controlRow}>
                <div className={styles.pillRow}>
                  {(['right', 'left', 'top', 'bottom'] as const).map((edge) => (
                    <button
                      key={edge}
                      type="button"
                      aria-pressed={selectedEdge === edge}
                      className={`${styles.pillBtn} ${selectedEdge === edge ? styles.pillBtnActive : ''}`}
                      onClick={() => {
                        setSelectedEdge(edge);
                        setIsSlidingEdge(false);
                      }}
                    >
                      {edge.charAt(0).toUpperCase() + edge.slice(1)}
                    </button>
                  ))}
                </div>

                <div className={styles.pillRow}>
                  {([1, 2] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={fingerSlot === slot}
                      className={`${styles.pillBtn} ${fingerSlot === slot ? styles.pillBtnActive : ''}`}
                      onClick={() => setFingerSlot(slot)}
                    >
                      {slot}F
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.sliderWrap}>
                <label className={styles.controlLabel} htmlFor={`edge-zone-${mode}`}>
                  Edge Zone
                </label>
                <input
                  id={`edge-zone-${mode}`}
                  type="range"
                  min={2}
                  max={15}
                  step={1}
                  value={edgeZonePct}
                  aria-label="Edge zone width"
                  className={styles.pvRange}
                  onChange={(e) => setEdgeZonePct(Number.parseInt(e.target.value, 10))}
                />
                <span className={`${styles.controlLabel} ${styles.tabular}`}>{edgeZonePct}%</span>
              </div>

              {!isCompact && (
                <div className={styles.controlRow}>
                  <span className={styles.controlLabel}>
                    {selectedEdge.toUpperCase()} ({fingerSlot}F): {currentAction.name}
                  </span>
                  <div className={styles.pillRow}>
                    <button type="button" className={styles.pillBtn} onClick={() => handleNudgeEdge(-10)}>
                      −
                    </button>
                    <button type="button" className={styles.pillBtn} onClick={() => handleNudgeEdge(10)}>
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div
              className={styles.clickStage}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setVector({ dx: 0, dy: 0 })}
              aria-label="Interactive 360 degree autoscroll orb stage"
            >
              <div className={styles.clickStageHud}>
                <span className={styles.clickHudBadge}>{statusText}</span>
                <span className={styles.clickHudBadge}>
                  {scrollMode === '360' ? '360° Free' : 'Vertical Only'}
                </span>
              </div>

              <div
                className={styles.clickMockPage}
                style={{ transform: `translate(${pageShiftX}px, ${pageShiftY}px)` }}
              >
                <div className={styles.clickLine} style={{ width: '58%', height: 12, background: '#64748b' }} />
                <div className={styles.clickLine} style={{ width: '92%' }} />
                <div className={styles.clickLine} style={{ width: '84%' }} />
                <div className={styles.clickLine} style={{ width: '88%' }} />
                <div className={styles.clickLine} style={{ width: '68%' }} />
              </div>

              <div className={styles.clickOrb}>
                <svg
                  width="10"
                  height="6"
                  viewBox="0 0 10 6"
                  fill="none"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    opacity: orbActive ? 0.96 : 0,
                    transform: `translate(${chevronX}px, ${chevronY}px) rotate(${chevronDeg}deg)`,
                    transition: 'opacity 0.12s ease',
                  }}
                >
                  <path
                    d="M1 5 Q5 1 9 5"
                    stroke="#0284c7"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <div className={styles.clickControls}>
              <div className={styles.controlRow}>
                <div className={styles.pillRow}>
                  {(['up', 'down', 'left', 'right', 'idle'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      className={styles.pillBtn}
                      onClick={() => handleDirectionClick(dir)}
                    >
                      {DIRECTION_VECTORS[dir].label}
                    </button>
                  ))}
                </div>

                <div className={styles.pillRow}>
                  <button
                    type="button"
                    aria-pressed={scrollMode === '360'}
                    className={`${styles.pillBtn} ${scrollMode === '360' ? styles.pillBtnActive : ''}`}
                    onClick={() => setScrollMode('360')}
                  >
                    360° Free
                  </button>
                  <button
                    type="button"
                    aria-pressed={scrollMode === 'vertical'}
                    className={`${styles.pillBtn} ${scrollMode === 'vertical' ? styles.pillBtnActive : ''}`}
                    onClick={() => setScrollMode('vertical')}
                  >
                    Vertical Only
                  </button>
                </div>
              </div>

              <div className={styles.sliderWrap}>
                <label className={styles.controlLabel} htmlFor={`click-speed-${mode}`}>
                  Speed
                </label>
                <input
                  id={`click-speed-${mode}`}
                  type="range"
                  min={0.3}
                  max={3.0}
                  step={0.1}
                  value={speed}
                  aria-label="Autoscroll speed"
                  className={styles.pvRange}
                  onChange={(e) => setSpeed(Number.parseFloat(e.target.value))}
                />
                <span className={`${styles.controlLabel} ${styles.tabular}`}>{speed.toFixed(1)}x</span>
              </div>

              <div className={styles.controlRow}>
                {isCompact ? (
                  <div className={styles.pillRow}>
                    <label className={styles.controlLabel} htmlFor={`click-fingers-${mode}`}>
                      Fingers
                    </label>
                    <select
                      id={`click-fingers-${mode}`}
                      aria-label="Trackpad fingers"
                      className={styles.pvSelect}
                      style={{ width: 'auto' }}
                      value={fingers}
                      onChange={(e) => setFingers(Number.parseInt(e.target.value, 10))}
                    >
                      {ALL_FINGERS.map((count) => (
                        <option key={count} value={count}>
                          {count} Fingers
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className={styles.pillRow}>
                    <span className={styles.controlLabel}>Fingers:</span>
                    {QUICK_FINGERS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={fingers === count}
                        className={`${styles.pillBtn} ${fingers === count ? styles.pillBtnActive : ''}`}
                        onClick={() => setFingers(count)}
                      >
                        {count}
                      </button>
                    ))}
                    <select
                      aria-label="Trackpad fingers"
                      className={styles.pvSelect}
                      style={{ width: 'auto' }}
                      value={fingers}
                      onChange={(e) => setFingers(Number.parseInt(e.target.value, 10))}
                    >
                      {ALL_FINGERS.map((count) => (
                        <option key={count} value={count}>
                          {count} Fingers
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="button"
                  role="switch"
                  aria-checked={smartProtection}
                  className={`${styles.pillBtn} ${smartProtection ? styles.pillBtnActive : ''}`}
                  onClick={() => setSmartProtection((prev) => !prev)}
                >
                  Smart Protection: {smartProtection ? 'On' : 'Off'}
                </button>
              </div>

              <div className={styles.pillRow}>
                {(
                  [
                    { id: 'page', label: 'Empty Page' },
                    { id: 'link', label: 'Link / Tab' },
                    { id: 'editor', label: 'Figma · VS Code' },
                  ] as const
                ).map((ctx) => (
                  <button
                    key={ctx.id}
                    type="button"
                    aria-pressed={targetContext === ctx.id}
                    className={`${styles.pillBtn} ${targetContext === ctx.id ? styles.pillBtnActive : ''}`}
                    onClick={() => setTargetContext(ctx.id)}
                  >
                    {ctx.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PliwClickPreview;
