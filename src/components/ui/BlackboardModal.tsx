import { useEffect } from 'react';
import { EAVESDROP_CONVERSATIONS } from '../../data/rumors';
import { CHAPTER_MAP } from '../../data/story';
import { generateVillageNewspaper } from '../../systems/rumorEngine';
import { useGameStore } from '../../state/gameStore';

export function BlackboardModal() {
  const { state, closeBlackboard } = useGameStore();

  useEffect(() => {
    if (!state.isBlackboardOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && !e.repeat) {
        e.preventDefault();
        closeBlackboard();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.isBlackboardOpen, closeBlackboard]);

  if (!state.isBlackboardOpen) return null;

  const discoveredClues = EAVESDROP_CONVERSATIONS.filter((c) =>
    state.discoveredClueIds.includes(c.clueId),
  );
  const completedQuestsCount = Object.values(state.questStates).filter(
    (q) => q.status === 'completed',
  ).length;
  const newspaper = generateVillageNewspaper({
    dayNumber: state.dayNumber,
    missionStage: state.missionStage,
    hasDroppedParcelInRain: state.hasDroppedParcelInRain,
    unpaidTeaCount: state.unpaidTeaCount,
    teaPurchasedCount: state.teaPurchasedCount,
    damageControlStage: state.damageControlStage,
    discoveredClueIds: state.discoveredClueIds,
    collectedItemIds: state.collectedItemIds,
    storyChapter: state.worldMemory.storyChapter,
    disputeResolution: state.worldMemory.disputeResolution,
    vayanashalaPurpose: state.worldMemory.vayanashalaPurpose,
    earnedEnding: state.worldMemory.earnedEnding,
    witnessCount: state.worldMemory.witnessIdsRecorded.length,
    storyFlags: state.worldMemory.storyFlags,
    completedQuestsCount,
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(8, 12, 10, 0.7)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 28,
      }}
    >
      <div
        role="dialog"
        aria-label="Chaya Kada Live Blackboard"
        style={{
          width: '100%',
          maxWidth: 740,
          maxHeight: '88vh',
          overflowY: 'auto',
          background: '#191e21',
          border: '6px solid #6c492d',
          borderRadius: 12,
          padding: '20px 24px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
        }}
      >
        {/* Header inspired by ruled Kerala shop slate */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '2px solid #6fb3d2',
            paddingBottom: 12,
            marginBottom: 14,
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#a8ddf5' }}>
              ചായക്കട വാർത്താ ബോർഡ് — Day {state.dayNumber} Morning Edition
            </div>
            <div style={{ fontSize: 12, color: '#b7c7cf', marginTop: 2 }}>
              Chandran&apos;s Tea Shop Live Rumor Slate • Gossip Meter: {state.gossip}%
              {state.unpaidTeaCount > 0 ? ` • Unpaid Tea Tab: ${state.unpaidTeaCount}` : ''}
            </div>
          </div>
          <button
            type="button"
            onClick={closeBlackboard}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(168, 221, 245, 0.45)',
              color: '#f2f0e6',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Ruled Chalk Headlines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          {state.morningHeadlines.map((headline) => (
            <div
              key={headline.id}
              style={{
                borderBottom: '1px solid rgba(111, 179, 210, 0.35)',
                paddingBottom: 10,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: '#fff7e0', marginBottom: 3 }}>
                • {headline.malayalamHeadline}
              </div>
              <div style={{ fontSize: 13, color: '#dbe7ec' }}>{headline.englishHeadline}</div>
              <div
                className="mono"
                style={{ fontSize: 11, color: '#8ab4c9', marginTop: 3 }}
              >
                Verified Source: {headline.sourceEvent}
              </div>
            </div>
          ))}
        </div>

        {/* Discovered Eavesdrop Clues Log */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(111, 179, 210, 0.28)',
            borderRadius: 10,
            padding: 14,
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#f5b942',
              marginBottom: 8,
            }}
          >
            Discovered Eavesdrop Clues ({discoveredClues.length} / {EAVESDROP_CONVERSATIONS.length})
          </div>
          {discoveredClues.length === 0 ? (
            <div style={{ fontSize: 13, color: '#b7c4ba' }}>
              Sit on the Tea Shop bench outside and hold [H] to listen in on nearby conversations!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {discoveredClues.map((clue) => (
                <div
                  key={clue.clueId}
                  style={{
                    fontSize: 13,
                    padding: '6px 10px',
                    background: 'rgba(16, 28, 22, 0.7)',
                    borderRadius: 8,
                    borderLeft: '3px solid #48c774',
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#f6f3e8' }}>
                    [{clue.clueCategory.toUpperCase()}] {clue.clueTitle}
                  </div>
                  <div style={{ color: '#c4d2c7', marginTop: 2 }}>{clue.clueDetail}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vellimala Story & World Memory Chronicle */}
        <div
          style={{
            marginTop: 14,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(245, 185, 66, 0.28)',
            borderRadius: 10,
            padding: 14,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#93c5fd', marginBottom: 6 }}>
            📖 {CHAPTER_MAP[state.worldMemory.storyChapter].title} • Recorded Town Memories
          </div>
          <div style={{ fontSize: 12.5, color: '#c4d2c7', marginBottom: 8 }}>
            {CHAPTER_MAP[state.worldMemory.storyChapter].objectiveSummary}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {state.worldMemory.memoriesRecorded.slice(0, 4).map((mem, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: 12,
                  color: '#e6f4ea',
                  background: 'rgba(16, 28, 22, 0.65)',
                  padding: '5px 8px',
                  borderRadius: 6,
                }}
              >
                • {mem}
              </div>
            ))}
          </div>
        </div>

        {/* Today's Vellimala Express Village Newspaper */}
        <div
          style={{
            marginTop: 14,
            background: '#efe7d2',
            color: '#1f2320',
            border: '2px solid #8a7b5b',
            borderRadius: 10,
            padding: 14,
          }}
        >
          <div
            className="mono"
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.08em',
              borderBottom: '2px solid #2b2a25',
              paddingBottom: 4,
              marginBottom: 8,
            }}
          >
            📰 {newspaper.editionLabel}
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#2b2418', marginBottom: 2 }}>
            {newspaper.leadHeadlineMl}
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: '#453521', marginBottom: 6 }}>
            {newspaper.leadHeadlineEn}
          </div>
          <p style={{ fontSize: 12.5, lineHeight: 1.45, margin: '0 0 10px', color: '#2f2c26' }}>
            {newspaper.leadBody}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {newspaper.columns.map((col) => (
              <div
                key={col.title}
                style={{
                  background: 'rgba(43, 42, 37, 0.08)',
                  borderRadius: 6,
                  padding: '6px 8px',
                  fontSize: 11.5,
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 2 }}>{col.title}</div>
                <div>{col.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
