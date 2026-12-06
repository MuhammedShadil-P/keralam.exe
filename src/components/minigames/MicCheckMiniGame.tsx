import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { playMicFeedbackSound, playParcelSound } from '../../systems/audio';

export function evaluateMicBalance(
  micVol: number,
  speakerVol: number,
  feedbackCtrl: number,
  targetMic: number,
  targetSpeaker: number,
): {
  readonly clarity: number;
  readonly feedbackRisk: number;
  readonly statusKey: 'quiet' | 'feedback' | 'tuning' | 'clear';
} {
  const rawLoad = micVol * 0.55 + speakerVol * 0.55 - feedbackCtrl * 0.68;
  const feedbackRisk = Math.max(0, Math.min(100, Math.round((rawLoad - 18) * 1.9)));

  const micDiff = Math.abs(micVol - targetMic);
  const spkDiff = Math.abs(speakerVol - targetSpeaker);
  const baseClarity = 100 - (micDiff * 0.9 + spkDiff * 0.9) - feedbackRisk * 0.95;
  const clarity = Math.max(0, Math.min(100, Math.round(baseClarity)));

  if (feedbackRisk >= 55) {
    return { clarity, feedbackRisk, statusKey: 'feedback' };
  }
  if (micVol < targetMic - 18 || speakerVol < targetSpeaker - 18) {
    return { clarity, feedbackRisk, statusKey: 'quiet' };
  }
  if (clarity >= 72) {
    return { clarity, feedbackRisk, statusKey: 'clear' };
  }
  return { clarity, feedbackRisk, statusKey: 'tuning' };
}

const VASU_REACTIONS: Readonly<
  Record<'quiet' | 'feedback' | 'tuning' | 'clear', { readonly ml: string; readonly en: string }>
> = {
  quiet: {
    ml: 'വാസു: "ഹലോ ഹലോ! ഒന്നും കേൾക്കുന്നില്ലല്ലോ—മൈക്കും സ്പീക്കറും കൂട്ടൂ!"',
    en: 'Secretary Vasu: "Hello?! Nobody past the bus stop can hear a word—turn up Mic & Speaker!"',
  },
  feedback: {
    ml: 'വാസു: "അയ്യോ ചെവി പൊട്ടി! കീ-കീ ശബ്ദം നിർത്തൂ—Feedback Control കൂട്ടൂ!"',
    en: 'Secretary Vasu: "AAYYO MY EARS! Stop that feedback screech—boost Feedback Control or lower gain!"',
  },
  tuning: {
    ml: 'വാസു: "കുറച്ചുകൂടി ശരിയാക്കൂ—സ്റ്റേജിന്റെ മൈക്ക് ടെസ്റ്റ് ഉടനെ തുടങ്ങണം!"',
    en: 'Secretary Vasu: "Almost there, keep tuning—committee guests are tapping their watches!"',
  },
  clear: {
    ml: 'വാസു: "സൂപ്പർ ക്ലാരിറ്റി! കവല മുഴുവൻ കിടുങ്ങി—ഈ ലെവൽ പിടിച്ചുനിൽക്കൂ!"',
    en: 'Secretary Vasu: "Crystal clear! Hold this exact balance to lock in the festival sound!"',
  },
};

export function MicCheckMiniGame() {
  const { state, closeMiniGame, completeMicCheckMiniGame } = useGameStore();
  const isOpen = state.activeMiniGame === 'mic_check';

  const [micVol, setMicVol] = useState(40);
  const [speakerVol, setSpeakerVol] = useState(40);
  const [feedbackCtrl, setFeedbackCtrl] = useState(45);
  const [targetMic, setTargetMic] = useState(68);
  const [targetSpeaker, setTargetSpeaker] = useState(66);
  const [stability, setStability] = useState(0);
  const [completed, setCompleted] = useState(false);

  const feedbackBeepRef = useRef(0);
  const completedRef = useRef(false);
  const stabilityRef = useRef(0);
  const micVolRef = useRef(micVol);
  micVolRef.current = micVol;
  const speakerVolRef = useRef(speakerVol);
  speakerVolRef.current = speakerVol;
  const feedbackCtrlRef = useRef(feedbackCtrl);
  feedbackCtrlRef.current = feedbackCtrl;

  useEffect(() => {
    if (!isOpen) return;
    setMicVol(42);
    setSpeakerVol(42);
    setFeedbackCtrl(45);
    setTargetMic(68);
    setTargetSpeaker(66);
    stabilityRef.current = 0;
    setStability(0);
    setCompleted(false);
    completedRef.current = false;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeMiniGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeMiniGame]);

  const balance = evaluateMicBalance(micVol, speakerVol, feedbackCtrl, targetMic, targetSpeaker);

  useEffect(() => {
    if (!isOpen || completed) return;

    let lastTime = performance.now();
    let elapsed = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Gentle live drift simulating festival wind & podium movement
      const nextTargetMic = Math.round(66 + Math.sin(elapsed * 0.45) * 8);
      const nextTargetSpk = Math.round(64 + Math.cos(elapsed * 0.35) * 8);
      setTargetMic(nextTargetMic);
      setTargetSpeaker(nextTargetSpk);

      const current = evaluateMicBalance(
        micVolRef.current,
        speakerVolRef.current,
        feedbackCtrlRef.current,
        nextTargetMic,
        nextTargetSpk,
      );

      if (current.statusKey === 'feedback') {
        feedbackBeepRef.current += dt;
        if (feedbackBeepRef.current >= 0.75) {
          feedbackBeepRef.current = 0;
          playMicFeedbackSound();
        }
      }

      const delta =
        current.clarity >= 72
          ? dt * 21
          : current.statusKey === 'feedback'
            ? -dt * 14
            : -dt * 4;
      const nextStability = Math.max(0, Math.min(100, stabilityRef.current + delta));
      stabilityRef.current = nextStability;
      setStability(nextStability);

      if (nextStability >= 100 && !completedRef.current) {
        completedRef.current = true;
        setCompleted(true);
        playParcelSound('pickup');
        completeMicCheckMiniGame();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, completed, completeMicCheckMiniGame]);

  if (!isOpen) return null;

  const reaction = VASU_REACTIONS[balance.statusKey];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(8, 12, 18, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        zIndex: 35,
      }}
    >
      <div
        role="dialog"
        aria-label="Festival Loudspeaker Mic Check"
        style={{
          width: '100%',
          maxWidth: 560,
          background: 'linear-gradient(180deg, #1b2440 0%, #151a26 100%)',
          border: '2px solid #d4497a',
          borderRadius: 18,
          padding: 22,
          boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#ffd257' }}>
              ഉത്സവ കലാസന്ധ്യ • Festival Mic Check
            </div>
            <div style={{ fontSize: 12, color: '#c4d0e8' }}>
              Balance Mic, Speaker & Feedback Suppressor to satisfy Committee Secretary Vasu
            </div>
          </div>
          <button
            type="button"
            onClick={closeMiniGame}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.22)',
              color: '#f6f3e8',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Vasu Reaction Box */}
        <div
          style={{
            background:
              balance.statusKey === 'feedback'
                ? 'rgba(201, 51, 43, 0.25)'
                : balance.statusKey === 'clear'
                  ? 'rgba(72, 199, 116, 0.18)'
                  : 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: '#fff5da', marginBottom: 4 }}>
            {completed
              ? 'വാസു: "അടിപൊളി! സ്റ്റേജ് സൗണ്ട് സൂപ്പറായി—ഇതാ ₹35 ഉം നാട്ടിൽ നല്ല പേരും!"'
              : reaction.ml}
          </div>
          <div style={{ fontSize: 13, color: '#d0d9ea' }}>
            {completed
              ? 'Secretary Vasu: "Adipoli! Crystal-clear festival sound—take ₹35 honorarium and Town Fame!"'
              : reaction.en}
          </div>
        </div>

        {/* Live Meters */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ background: 'rgba(0,0,0,0.28)', borderRadius: 10, padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span>Signal Clarity (Target ≥ 72%)</span>
              <strong className="mono" style={{ color: balance.clarity >= 72 ? '#5ce089' : '#ffd257' }}>
                {balance.clarity}%
              </strong>
            </div>
            <div style={{ height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, marginTop: 6 }}>
              <div
                style={{
                  height: '100%',
                  width: `${balance.clarity}%`,
                  background: balance.clarity >= 72 ? '#48c774' : '#f5b942',
                  borderRadius: 4,
                  transition: 'width 80ms linear',
                }}
              />
            </div>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.28)', borderRadius: 10, padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span>Feedback Screech Risk</span>
              <strong className="mono" style={{ color: balance.feedbackRisk >= 55 ? '#ff7359' : '#8fd3f4' }}>
                {balance.feedbackRisk}%
              </strong>
            </div>
            <div style={{ height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, marginTop: 6 }}>
              <div
                style={{
                  height: '100%',
                  width: `${balance.feedbackRisk}%`,
                  background: balance.feedbackRisk >= 55 ? '#e0483e' : '#5aa6d6',
                  borderRadius: 4,
                  transition: 'width 80ms linear',
                }}
              />
            </div>
          </div>
        </div>

        {/* Mixer Sliders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label style={{ fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>🎤 Microphone Volume (Sweet Spot ≈ {targetMic})</span>
              <span className="mono">{micVol}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={micVol}
              disabled={completed}
              onChange={(e) => setMicVol(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f5b942' }}
            />
          </label>

          <label style={{ fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>📢 Speaker Volume (Sweet Spot ≈ {targetSpeaker})</span>
              <span className="mono">{speakerVol}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={speakerVol}
              disabled={completed}
              onChange={(e) => setSpeakerVol(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#48c774' }}
            />
          </label>

          <label style={{ fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>🎛 Feedback Suppressor Control (Keep high enough to block screech)</span>
              <span className="mono">{feedbackCtrl}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={feedbackCtrl}
              disabled={completed}
              onChange={(e) => setFeedbackCtrl(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#6fb3d2' }}
            />
          </label>
        </div>

        {/* Overall Lock-in Progress */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
            <span>Sound Check Lock-In</span>
            <span className="mono">{Math.round(stability)}%</span>
          </div>
          <div style={{ height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 5 }}>
            <div
              style={{
                height: '100%',
                width: `${Math.round(stability)}%`,
                background: '#48c774',
                borderRadius: 5,
                transition: 'width 60ms linear',
              }}
            />
          </div>
        </div>

        {completed && (
          <button
            type="button"
            onClick={closeMiniGame}
            style={{
              background: '#f5b942',
              color: '#101613',
              border: 'none',
              borderRadius: 10,
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Done! Return to Festival Ground
          </button>
        )}
      </div>
    </div>
  );
}
