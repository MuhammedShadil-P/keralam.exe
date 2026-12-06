import { useEffect } from 'react';
import { DIALOGUE_NODES } from '../../data/dialogue';
import { useGameStore } from '../../state/gameStore';

export function DialogueModal() {
  const { state, selectDialogueChoice, closeDialogue } = useGameStore();
  const node = state.activeDialogueNodeId ? DIALOGUE_NODES[state.activeDialogueNodeId] : undefined;

  useEffect(() => {
    if (!node) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        closeDialogue();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        if (node.choices.length === 1) {
          e.preventDefault();
          selectDialogueChoice(0);
        }
        return;
      }
      const match = /^Digit([1-9])$/.exec(e.code);
      if (match?.[1]) {
        const index = Number(match[1]) - 1;
        if (index < node.choices.length) {
          e.preventDefault();
          selectDialogueChoice(index);
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [node, selectDialogueChoice, closeDialogue]);

  if (!node) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 10, 8, 0.45)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '28px 20px',
        zIndex: 25,
      }}
    >
      <div
        role="dialog"
        aria-label={`Dialogue with ${node.speaker}`}
        style={{
          width: '100%',
          maxWidth: 680,
          background: 'rgba(16, 26, 20, 0.96)',
          border: '1px solid var(--panel-border)',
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
            alignItems: 'baseline',
            marginBottom: 10,
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-gold)' }}>
              {node.speaker}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{node.speakerRole}</div>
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

        <p
          style={{
            fontSize: 16,
            lineHeight: 1.55,
            color: 'var(--text-main)',
            marginBottom: 18,
          }}
        >
          “{node.text}”
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {node.choices.map((choice, idx) => (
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
