import { useState } from 'react';
import { QUEST_CATALOG, QUEST_CATEGORY_LABELS } from '../../data/missions';
import { useGameStore } from '../../state/gameStore';
import type { QuestCategory, QuestStatus } from '../../types/game';

type CategoryFilter = 'all' | QuestCategory;

const FILTER_TABS: readonly { readonly id: CategoryFilter; readonly label: string }[] = [
  { id: 'all', label: 'All Quests' },
  { id: 'main_story', label: QUEST_CATEGORY_LABELS.main_story },
  { id: 'daily_errands', label: QUEST_CATEGORY_LABELS.daily_errands },
  { id: 'gossip_investigation', label: QUEST_CATEGORY_LABELS.gossip_investigation },
  { id: 'tea_shop_tasks', label: QUEST_CATEGORY_LABELS.tea_shop_tasks },
  { id: 'festival_missions', label: QUEST_CATEGORY_LABELS.festival_missions },
  { id: 'mini_game_challenges', label: QUEST_CATEGORY_LABELS.mini_game_challenges },
  { id: 'hidden_discoveries', label: QUEST_CATEGORY_LABELS.hidden_discoveries },
];

const STATUS_STYLES: Readonly<
  Record<QuestStatus, { readonly bg: string; readonly color: string; readonly label: string }>
> = {
  active: { bg: 'rgba(245, 185, 66, 0.22)', color: '#ffd56b', label: 'ACTIVE' },
  available: { bg: 'rgba(126, 200, 227, 0.16)', color: '#9ee0ff', label: 'AVAILABLE' },
  completed: { bg: 'rgba(72, 199, 116, 0.22)', color: '#7ee8a6', label: 'COMPLETED' },
  failed: { bg: 'rgba(255, 107, 107, 0.2)', color: '#ff9696', label: 'FAILED' },
};

export function MissionTrackerModal() {
  const {
    state,
    closeMissionsModal,
    acceptOptionalQuest,
    abandonOptionalQuest,
    restartOptionalQuest,
    setTrackedQuest,
  } = useGameStore();
  const [filter, setFilter] = useState<CategoryFilter>('all');

  if (!state.isMissionModalOpen || state.isPaused || state.activeMiniGame !== null) {
    return null;
  }

  const completedCount = QUEST_CATALOG.filter(
    (q) => state.questStates[q.id]?.status === 'completed',
  ).length;
  const activeCount = QUEST_CATALOG.filter(
    (q) => state.questStates[q.id]?.status === 'active',
  ).length;

  const visibleQuests =
    filter === 'all' ? QUEST_CATALOG : QUEST_CATALOG.filter((q) => q.category === filter);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 9, 7, 0.78)',
        backdropFilter: 'blur(7px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        zIndex: 34,
      }}
    >
      <div
        role="dialog"
        aria-label="Kavala Mission Tracker"
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '90vh',
          background: 'linear-gradient(180deg, #16241c 0%, #0e1612 100%)',
          border: '2px solid rgba(245, 185, 66, 0.55)',
          borderRadius: 18,
          padding: 20,
          boxShadow: '0 26px 68px rgba(0,0,0,0.75)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            paddingBottom: 10,
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--accent-gold)' }}>
              📜 Kavala Town Mission Tracker
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Active: <strong style={{ color: '#ffd56b' }}>{activeCount}</strong> • Completed:{' '}
              <strong style={{ color: '#7ee8a6' }}>
                {completedCount}/{QUEST_CATALOG.length}
              </strong>{' '}
              • Data-driven world quests &amp; errands
            </div>
          </div>
          <button
            type="button"
            onClick={closeMissionsModal}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-main)',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              style={{
                padding: '5px 10px',
                borderRadius: 999,
                border:
                  filter === tab.id
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  filter === tab.id ? 'rgba(245, 185, 66, 0.22)' : 'rgba(255,255,255,0.04)',
                color: 'var(--text-main)',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Quest Cards List */}
        <div
          className="lcd-scroll"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            overflowY: 'auto',
            paddingRight: 4,
          }}
        >
          {visibleQuests.map((quest) => {
            const progress = state.questStates[quest.id] ?? {
              status: 'available',
              attempts: 0,
            };
            const st = STATUS_STYLES[progress.status];
            const isTracked = state.trackedQuestId === quest.id;
            const flags = state.worldMemory.storyFlags;
            const blockedByChoice =
              Boolean(quest.lockedIfFlags?.some((f) => flags.includes(f))) ||
              Boolean(
                quest.unlockedByFlags &&
                  quest.unlockedByFlags.length > 0 &&
                  !quest.unlockedByFlags.every((f) => flags.includes(f)),
              );

            return (
              <div
                key={quest.id}
                style={{
                  background: isTracked
                    ? 'rgba(245, 185, 66, 0.08)'
                    : 'rgba(255,255,255,0.04)',
                  border: isTracked
                    ? '1.5px solid rgba(245, 185, 66, 0.6)'
                    : '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>
                      {quest.title}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: 'rgba(255,255,255,0.08)',
                        color: '#cfe3d7',
                      }}
                    >
                      {QUEST_CATEGORY_LABELS[quest.category]}
                    </span>
                    {isTracked && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: '#f5b942',
                          color: '#101613',
                        }}
                      >
                        ★ TRACKED
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: st.bg,
                      color: st.color,
                    }}
                  >
                    {st.label}
                  </span>
                </div>

                <p style={{ fontSize: 12.5, color: '#ddeae2', lineHeight: 1.45, margin: 0 }}>
                  {quest.description}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 6,
                    fontSize: 11.5,
                    background: 'rgba(0,0,0,0.22)',
                    borderRadius: 8,
                    padding: '8px 10px',
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Starting NPC: </span>
                    <strong style={{ color: '#ffd56b' }}>{quest.startingNpcName}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Reward: </span>
                    <strong style={{ color: '#7ee8a6' }}>+₹{quest.rewardMoney}</strong>
                    <span style={{ color: '#9ed6b5' }}>
                      {' '}
                      (Respect {quest.reputationEffects.respectDelta >= 0 ? '+' : ''}
                      {quest.reputationEffects.respectDelta}, Fame +
                      {quest.reputationEffects.fameDelta}
                      {quest.reputationEffects.gossipDelta !== 0
                        ? `, Gossip ${quest.reputationEffects.gossipDelta > 0 ? '+' : ''}${quest.reputationEffects.gossipDelta}`
                        : ''}
                      )
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: '#fff1cc' }}>
                  <strong>Objective:</strong> {quest.objective}
                </div>

                <div
                  style={{
                    fontSize: 11,
                    color: '#a9cfc1',
                    background: 'rgba(255,255,255,0.03)',
                    borderLeft: '3px solid rgba(245, 185, 66, 0.5)',
                    padding: '5px 8px',
                  }}
                >
                  <div>{quest.optionalDialogue.ml}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{quest.optionalDialogue.en}</div>
                </div>

                {quest.failureConditionText && (
                  <div style={{ fontSize: 11, color: '#f3b7a0' }}>
                    <strong>Note / Failure:</strong> {quest.failureConditionText}
                  </div>
                )}

                {blockedByChoice && progress.status === 'available' && (
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: '#fca5a5',
                      background: 'rgba(180, 40, 40, 0.2)',
                      border: '1px solid rgba(252, 165, 165, 0.4)',
                      borderRadius: 8,
                      padding: '6px 10px',
                    }}
                  >
                    🔒 {quest.lockReason ?? 'Locked — requires an earlier branching story decision.'}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 2 }}>
                  {progress.status === 'available' && !blockedByChoice && (
                    <button
                      type="button"
                      onClick={() => acceptOptionalQuest(quest.id)}
                      style={{
                        background: 'var(--accent-gold)',
                        color: '#101613',
                        border: 'none',
                        borderRadius: 8,
                        padding: '6px 14px',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      ▶ Start &amp; Track Mission
                    </button>
                  )}

                  {progress.status === 'active' && (
                    <>
                      {!isTracked && (
                        <button
                          type="button"
                          onClick={() => setTrackedQuest(quest.id)}
                          style={{
                            background: 'rgba(245, 185, 66, 0.2)',
                            border: '1px solid rgba(245, 185, 66, 0.55)',
                            color: '#ffd56b',
                            borderRadius: 8,
                            padding: '6px 12px',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          ★ Track on HUD
                        </button>
                      )}
                      {quest.canAbandon && (
                        <button
                          type="button"
                          onClick={() => abandonOptionalQuest(quest.id)}
                          style={{
                            background: 'rgba(255, 107, 107, 0.16)',
                            border: '1px solid rgba(255, 107, 107, 0.45)',
                            color: '#ffb2b2',
                            borderRadius: 8,
                            padding: '6px 12px',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          Abandon Mission
                        </button>
                      )}
                    </>
                  )}

                  {progress.status === 'failed' && quest.canAbandon && (
                    <button
                      type="button"
                      onClick={() => restartOptionalQuest(quest.id)}
                      style={{
                        background: 'rgba(72, 199, 116, 0.22)',
                        border: '1px solid rgba(72, 199, 116, 0.55)',
                        color: '#b6f7cc',
                        borderRadius: 8,
                        padding: '6px 14px',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      ↻ Restart Mission
                    </button>
                  )}

                  {progress.status === 'completed' && (
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#7ee8a6',
                        padding: '5px 10px',
                      }}
                    >
                      ✓ Completed ({progress.note ?? quest.completionConditionText})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
