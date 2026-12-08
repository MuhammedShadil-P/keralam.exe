import { useEffect, useState } from 'react';

const STATUS_LINES = [
  "Warming Chandran's samovar & chaya kettle…",
  'Checking KSRTC junction timings…',
  'Sweeping the Vayanashala carrom board…',
  'Tuning Kavala Panchayat loudspeaker…',
];

export function LoadingScreen({ sceneReady }: { readonly sceneReady: boolean }) {
  const [progress, setProgress] = useState(28);
  const [visible, setVisible] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const minDurationMs = 750;

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const ratio = Math.min(1, elapsed / minDurationMs);
      const targetProgress = sceneReady ? Math.round(35 + ratio * 65) : Math.min(82, Math.round(28 + ratio * 50));
      setProgress(targetProgress);

      if (sceneReady && elapsed >= minDurationMs) {
        window.clearInterval(timer);
        setProgress(100);
        setFadingOut(true);
        window.setTimeout(() => setVisible(false), 320);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [sceneReady]);

  if (!visible) return null;

  const lineIndex = Math.min(STATUS_LINES.length - 1, Math.floor((progress / 100) * STATUS_LINES.length));

  return (
    <div
      role="status"
      aria-label="Loading KERALAM.EXE"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'radial-gradient(circle at 50% 35%, #192b20 0%, #0b110d 72%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        zIndex: 60,
        opacity: fadingOut ? 0 : 1,
        transition: 'opacity 320ms ease',
        pointerEvents: fadingOut ? 'none' : 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'rgba(15, 24, 19, 0.94)',
          border: '1px solid rgba(245, 185, 66, 0.42)',
          borderRadius: 18,
          padding: 28,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          className="mono"
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#101613',
            background: '#f5b942',
            padding: '4px 12px',
            borderRadius: 999,
            alignSelf: 'center',
          }}
        >
          കേരളം.exe · LOADING TOWN
        </div>

        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.02em', color: '#f6f3e8' }}>
          KERALAM.EXE
        </h1>
        <p style={{ fontSize: 13, color: '#9ad4b0', marginTop: -6 }}>
          The Last Local · Slice-of-Life in Kavala Junction
        </p>

        <div
          style={{
            height: 8,
            background: 'rgba(255,255,255,0.08)',
            borderRadius: 999,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #48c774, #f5b942)',
              borderRadius: 999,
              transition: 'width 120ms ease',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#b7c4ba' }}>
          <span>{STATUS_LINES[lineIndex]}</span>
          <span className="mono" style={{ color: '#f5b942', fontWeight: 700 }}>
            {progress}%
          </span>
        </div>
      </div>
    </div>
  );
}
