import { QUEST_CATALOG } from '../../data/missions';
import { WORLD_COLLECTIBLES } from '../../data/rumors';
import { EARNED_ENDINGS_META } from '../../data/story';
import { KAVALA_TITLE_MAP } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';

export function TutorialModal() {
  const { state, closeTutorial } = useGameStore();
  if (!state.isTutorialOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Kavala Town How to Play Guide"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 12, 9, 0.78)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 55,
        padding: 16,
      }}
    >
      <div
        className="hud-panel lcd-scroll"
        style={{
          width: 'min(94vw, 560px)',
          maxHeight: '88vh',
          overflowY: 'auto',
          borderRadius: 18,
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--accent-gold)' }}>
            📖 Welcome to Kavala Junction — Quick Guide
          </div>
          <button
            type="button"
            onClick={closeTutorial}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff',
              borderRadius: 8,
              padding: '5px 11px',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            Close [Esc]
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, fontSize: 12.5 }}>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 10 }}>
            <strong style={{ color: '#86efac' }}>🏃 Explore &amp; Interact</strong>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Move with <code>WASD</code> / Arrow keys, <code>Shift</code> to sprint (<em>Madakki-Kuthal</em>),{' '}
              <code>Space</code> to jump, and <code>E</code> near glowing golden prompts to talk, deliver parcels, or sit.
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 10 }}>
            <strong style={{ color: '#ffd56b' }}>☕ Tea Shop, Kadam &amp; Clues</strong>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Read Chandran&apos;s Blackboard for daily rumors, sit on the bench &amp; hold <code>H</code> to eavesdrop clues,
              and settle Kadam tea credit cleanly to keep town Gossip low!
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 10 }}>
            <strong style={{ color: '#93c5fd' }}>📱 Phone, Quests &amp; Camera</strong>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Open your Kavala 3310 Phone with <code>P</code> (Bag with <code>I</code>, Photo Album inside!), track 11
              missions with <code>Q</code>, and enter Photo Mode anytime with <code>K</code>.
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 10 }}>
            <strong style={{ color: '#fca5a5' }}>⚽ Mini-Games, Bus &amp; Co-op</strong>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Play Carrom at Vayanashala, Penalty Shootout at Football Ground, Festival Mic Check, KSRTC Fast Shuttle at
              the Bus Stop, Tharavadu Porch Decor, or 2–4P Co-op with <code>M</code>!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={closeTutorial}
          style={{
            background: 'linear-gradient(135deg, #2d8a4e, #1f6b3a)',
            border: '1.5px solid #86efac',
            color: '#fff',
            borderRadius: 10,
            padding: '10px 16px',
            fontSize: 13.5,
            fontWeight: 800,
          }}
        >
          Let&apos;s Explore Kavala!
        </button>
      </div>
    </div>
  );
}

export function CompletionModal() {
  const { state, closeCompletion } = useGameStore();
  if (!state.isCompletionOpen) return null;

  const activeTitle = state.activeTitleId
    ? (KAVALA_TITLE_MAP[state.activeTitleId]?.label ?? state.activeTitleId)
    : 'Legend of Kavala';
  const endingMeta = state.worldMemory.earnedEnding
    ? EARNED_ENDINGS_META[state.worldMemory.earnedEnding]
    : null;

  return (
    <div
      role="dialog"
      aria-label="Kavala Town Completion Celebration"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 12, 9, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: 16,
      }}
    >
      <div
        className="hud-panel"
        style={{
          width: 'min(94vw, 500px)',
          borderRadius: 20,
          padding: 24,
          border: '2px solid var(--accent-gold)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          textAlign: 'center',
          boxShadow: '0 26px 70px rgba(0,0,0,0.75)',
        }}
      >
        <div style={{ fontSize: 38 }}>🏆</div>
        <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--accent-gold)' }}>
          KERALAM.EXE — MASTER OF KAVALA!
        </div>
        <div style={{ fontSize: 13, color: '#e6f4ea', lineHeight: 1.5 }}>
          You completed all <strong>{QUEST_CATALOG.length} Kavala Town Missions</strong> and earned the town&apos;s
          lasting respect as <strong>{activeTitle}</strong>!
        </div>
        {endingMeta && (
          <div
            style={{
              background: 'rgba(245, 185, 66, 0.12)',
              border: '1px solid rgba(245, 185, 66, 0.45)',
              borderRadius: 10,
              padding: '8px 12px',
              fontSize: 12,
              color: '#fff7e6',
            }}
          >
            <strong>
              {endingMeta.title} ({endingMeta.malayalamTitle})
            </strong>
            <div style={{ fontSize: 11.5, color: '#cfe7d6', marginTop: 2 }}>{endingMeta.tagline}</div>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            background: 'rgba(255,255,255,0.05)',
            borderRadius: 12,
            padding: 12,
            fontSize: 12.5,
          }}
        >
          <div>💰 Cash: <strong className="mono">₹{state.wallet.currentMoney}</strong></div>
          <div>🤝 Respect: <strong className="mono">{state.reputation}/100</strong></div>
          <div>⭐ Fame: <strong className="mono">{state.fame}/100</strong></div>
          <div>🔍 Clues: <strong className="mono">{state.discoveredClueIds.length}/5</strong></div>
          <div>🏺 Collectibles: <strong className="mono">{state.collectedItemIds.length}/{WORLD_COLLECTIBLES.length}</strong></div>
          <div>📷 Photos: <strong className="mono">{state.photos.length}</strong></div>
        </div>

        <button
          type="button"
          onClick={closeCompletion}
          style={{
            background: 'linear-gradient(135deg, #e09f3e, #b8731f)',
            border: '1.5px solid #ffd56b',
            color: '#1b1408',
            borderRadius: 10,
            padding: '10px 18px',
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          Keep Exploring Kavala Freely
        </button>
      </div>
    </div>
  );
}
