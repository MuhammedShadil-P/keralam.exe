import { HOME_DECOR_CATALOG } from '../../data/homeDecor';
import { WORLD_COLLECTIBLES } from '../../data/rumors';
import { KAVALA_TITLE_MAP } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';

export function HomeDecorModal() {
  const { state, closeMiniGame, buyHomeDecor, toggleEquipDecor } = useGameStore();
  if (state.activeMiniGame !== 'home_decor') return null;

  return (
    <div
      role="dialog"
      aria-label="Kavala Tharavadu Porch Decor & Trophy Shelf"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 12, 9, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 45,
        padding: 16,
      }}
    >
      <div
        className="hud-panel lcd-scroll"
        style={{
          width: 'min(94vw, 580px)',
          maxHeight: '86vh',
          overflowY: 'auto',
          borderRadius: 18,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-gold)' }}>
              🏡 Tharavadu Porch Decor &amp; Trophy Shelf
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Wallet Cash: <strong style={{ color: '#ffd56b' }}>₹{state.wallet.currentMoney}</strong> •
              Equipped on 3D Veranda: {state.equippedDecorIds.length}/{HOME_DECOR_CATALOG.length}
            </div>
          </div>
          <button
            type="button"
            onClick={closeMiniGame}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-main)',
              borderRadius: 8,
              padding: '5px 11px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Porch Decor Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {HOME_DECOR_CATALOG.map((item) => {
            const owned = state.ownedDecorIds.includes(item.id);
            const equipped = state.equippedDecorIds.includes(item.id);
            const canAfford = state.wallet.currentMoney >= item.price;

            return (
              <div
                key={item.id}
                style={{
                  background: equipped ? 'rgba(245, 185, 66, 0.1)' : 'rgba(255,255,255,0.04)',
                  border: equipped
                    ? '1px solid rgba(245, 185, 66, 0.55)'
                    : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>
                    {item.name}{' '}
                    <span style={{ fontSize: 11.5, color: item.accentColor }}>
                      ({item.malayalamName})
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {item.description}
                  </div>
                </div>
                {owned ? (
                  <button
                    type="button"
                    onClick={() => toggleEquipDecor(item.id)}
                    style={{
                      background: equipped ? 'rgba(72, 199, 116, 0.25)' : 'rgba(255,255,255,0.1)',
                      border: equipped
                        ? '1px solid rgba(72, 199, 116, 0.7)'
                        : '1px solid rgba(255,255,255,0.22)',
                      color: equipped ? '#bbf7d0' : '#fff',
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontSize: 12,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {equipped ? '✓ Displayed' : 'Display'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => buyHomeDecor(item.id)}
                    style={{
                      background: canAfford ? 'rgba(245, 185, 66, 0.24)' : 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(245, 185, 66, 0.5)',
                      color: canAfford ? '#ffd56b' : 'var(--text-muted)',
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontSize: 12,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Buy ₹{item.price}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Collectible Trophy Showcase */}
        <div
          style={{
            background: 'rgba(0,0,0,0.24)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, color: '#93c5fd', marginBottom: 6 }}>
            🏆 Collectible Trophies ({state.collectedItemIds.length}/{WORLD_COLLECTIBLES.length}) &amp; Titles ({state.unlockedTitleIds.length}/6)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {WORLD_COLLECTIBLES.map((c) => {
              const found = state.collectedItemIds.includes(c.id);
              return (
                <span
                  key={c.id}
                  style={{
                    fontSize: 11,
                    padding: '4px 8px',
                    borderRadius: 999,
                    background: found ? 'rgba(72, 199, 116, 0.2)' : 'rgba(255,255,255,0.05)',
                    border: found
                      ? '1px solid rgba(134, 239, 172, 0.5)'
                      : '1px solid rgba(255,255,255,0.1)',
                    color: found ? '#bbf7d0' : 'var(--text-muted)',
                  }}
                >
                  {found ? `✓ ${c.name}` : '🔒 ???'}
                </span>
              );
            })}
            {state.unlockedTitleIds.map((tid) => (
              <span
                key={tid}
                style={{
                  fontSize: 11,
                  padding: '4px 8px',
                  borderRadius: 999,
                  background: 'rgba(245, 185, 66, 0.2)',
                  border: '1px solid rgba(245, 185, 66, 0.5)',
                  color: '#ffd56b',
                }}
              >
                ★ {KAVALA_TITLE_MAP[tid]?.label ?? tid}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
