import { useEffect } from 'react';
import { DIALOGUE_NODES } from '../../data/dialogue';
import { getNpcFriendshipTier, NPC_PROFILE_MAP } from '../../data/story';
import { useGameStore } from '../../state/gameStore';
import { getVisibleChoices } from '../../systems/dialogueEngine';

export function DialogueModal() {
  const { state, selectDialogueChoice, closeDialogue } = useGameStore();
  const node = state.activeDialogueNodeId ? DIALOGUE_NODES[state.activeDialogueNodeId] : undefined;

  const visibleChoices = node
    ? getVisibleChoices(node, {
        missionStage: state.missionStage,
        damageControlStage: state.damageControlStage,
        weather: state.weather,
        timeOfDay: state.timeOfDay,
        reputation: state.reputation,
        fame: state.fame,
        gossip: state.gossip,
        isPlayerWet: state.playerWetSeconds > 0,
        isPowerCutActive: (state.eventManager.activeEvents.power_cut ?? 0) > 0,
        talkCount: state.activeNpcId ? (state.npcTalkCounts[state.activeNpcId] ?? 0) : 0,
        lastEntryId: state.activeNpcId ? state.lastNpcEntryIds[state.activeNpcId] : undefined,
        storyChapter: state.worldMemory.storyChapter,
        discoveredLoreIds: state.worldMemory.discoveredLoreIds,
        npcTrust: state.activeNpcId ? (state.npcTrust[state.activeNpcId] ?? 20) : 20,
        storyFlags: state.worldMemory.storyFlags,
        completedQuests: Object.keys(state.questStates).filter(
          (qid) => state.questStates[qid]?.status === 'completed',
        ),
        earnedEnding: state.worldMemory.earnedEnding ?? null,
      })
    : [];

  useEffect(() => {
    if (!node) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.repeat || e.code === 'Escape') {
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        if (visibleChoices.length === 1) {
          e.preventDefault();
          selectDialogueChoice(0);
        }
        return;
      }
      const match = /^Digit([1-9])$/.exec(e.code);
      if (match?.[1]) {
        const index = Number(match[1]) - 1;
        if (index < visibleChoices.length) {
          e.preventDefault();
          selectDialogueChoice(index);
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [node, visibleChoices.length, selectDialogueChoice]);

  if (!node) return null;

  const activeNpcTrust = state.activeNpcId ? state.npcTrust[state.activeNpcId] : undefined;
  const activeProfile = state.activeNpcId ? NPC_PROFILE_MAP[state.activeNpcId] : undefined;
  const friendshipTier = activeNpcTrust !== undefined ? getNpcFriendshipTier(activeNpcTrust) : null;
  const isDramaticScene = Boolean(node.sceneMood || node.cameraFraming === 'dramatic_closeup');
  const speakerInitials = node.speaker
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? '')
    .join('')
    .toUpperCase();

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: isDramaticScene
          ? 'linear-gradient(180deg, rgba(4, 8, 6, 0.72) 0%, rgba(4, 8, 6, 0.14) 24%, rgba(4, 8, 6, 0.25) 68%, rgba(4, 8, 6, 0.85) 100%)'
          : 'rgba(6, 10, 8, 0.48)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: isDramaticScene ? 'space-between' : 'flex-end',
        padding: isDramaticScene ? '0 20px 26px' : '28px 20px',
        zIndex: 25,
      }}
    >
      {isDramaticScene && (
        <div
          style={{
            width: '100vw',
            background: 'rgba(5, 9, 7, 0.92)',
            borderBottom: '1px solid rgba(245, 185, 66, 0.35)',
            padding: '10px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            className="mono"
            style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent-gold)', letterSpacing: '0.1em' }}
          >
            🎬 {node.sceneMood ?? 'KEY STORY SCENE'}
          </span>
          <span style={{ fontSize: 11.5, color: '#cfe7d6' }}>
            Character-Focused Camera Framing
          </span>
        </div>
      )}
      <div
        key={node.id}
        role="dialog"
        aria-label={`Dialogue with ${node.speaker}`}
        className="dialogue-card-in"
        style={{
          width: '100%',
          maxWidth: 720,
          background: 'rgba(16, 26, 20, 0.96)',
          border: isDramaticScene
            ? '1.5px solid rgba(245, 185, 66, 0.65)'
            : '1px solid var(--panel-border)',
          borderRadius: 16,
          padding: '20px 24px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2d6a4f, #1b4332)',
                border: '1.5px solid rgba(245, 185, 66, 0.65)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 14,
                color: '#ffd56b',
                flexShrink: 0,
              }}
            >
              {speakerInitials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-gold)' }}>
                  {node.speaker}
                </span>
                {friendshipTier && activeProfile && (
                  <span
                    className="mono"
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: 99,
                      background: 'rgba(72, 199, 116, 0.16)',
                      border: '1px solid rgba(72, 199, 116, 0.4)',
                      color: '#9bf0b5',
                    }}
                  >
                    {friendshipTier} ({activeNpcTrust})
                  </span>
                )}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{node.speakerRole}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDialogue}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.18)',
              color: 'var(--text-muted)',
              borderRadius: 8,
              padding: '4px 10px',
              fontSize: 12,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Malayalam Dialogue Line */}
        <p
          style={{
            fontSize: 17,
            fontWeight: 600,
            lineHeight: 1.55,
            color: '#fff6de',
            marginBottom: 8,
          }}
        >
          “{node.malayalamText}”
        </p>

        {/* English Subtitle */}
        <p
          style={{
            fontSize: 14,
            lineHeight: 1.5,
            color: '#b8cbbd',
            paddingLeft: 10,
            borderLeft: '2px solid rgba(245, 185, 66, 0.55)',
            marginBottom: 18,
          }}
        >
          {node.englishSubtitle}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {visibleChoices.map((choice, idx) => (
            <button
              key={`${node.id}_choice_${idx}`}
              type="button"
              onClick={() => selectDialogueChoice(idx)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                textAlign: 'left',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(245, 185, 66, 0.35)',
                borderRadius: 10,
                padding: '10px 14px',
                color: 'var(--text-main)',
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              <span
                className="mono"
                style={{
                  fontSize: 12,
                  color: 'var(--accent-gold)',
                  fontWeight: 700,
                }}
              >
                [{idx + 1}]
              </span>
              <span>{choice.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
