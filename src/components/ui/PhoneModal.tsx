import { useState } from 'react';
import { INVENTORY_CATEGORY_LABELS } from '../../data/items';
import { useGameStore } from '../../state/gameStore';
import type { InventoryCategory } from '../../types/game';

type CategoryFilter = 'all' | InventoryCategory;

const FILTER_OPTIONS: readonly { readonly id: CategoryFilter; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'parcel', label: 'Parcels' },
  { id: 'snack', label: 'Tea & Snacks' },
  { id: 'collectible', label: 'Collectibles' },
  { id: 'mission', label: 'Mission' },
  { id: 'festival', label: 'Festival' },
  { id: 'cosmetic', label: 'Cosmetics' },
];

export function PhoneModal() {
  const { state, closePhone, setPhoneTab, repayCredit, useInventoryItem } = useGameStore();
  const [filter, setFilter] = useState<CategoryFilter>('all');

  if (!state.isPhoneOpen || state.isPaused || state.activeMiniGame !== null) {
    return null;
  }

  const { wallet } = state;
  const filteredItems =
    filter === 'all'
      ? state.inventory
      : state.inventory.filter((item) => item.category === filter);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 10, 8, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 32,
      }}
    >
      <div
        role="dialog"
        aria-label="Kavala Phone Pattupetti and Inventory"
        style={{
          width: '100%',
          maxWidth: 460,
          maxHeight: '88vh',
          background: 'linear-gradient(180deg, #13221a 0%, #0d1511 100%)',
          border: '2px solid rgba(245, 185, 66, 0.55)',
          borderRadius: 24,
          padding: 18,
          boxShadow: '0 26px 64px rgba(0,0,0,0.72)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          overflow: 'hidden',
        }}
      >
        {/* Phone Top Status Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 8,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent-gold)' }}>
              📱 Kavala Phone • പട്ടുപെട്ടി
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Day {state.dayNumber} • {state.currentZoneName}
            </div>
          </div>
          <button
            type="button"
            onClick={closePhone}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-main)',
              borderRadius: 8,
              padding: '5px 10px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Phone App Switcher Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            onClick={() => setPhoneTab('wallet')}
            style={{
              padding: '9px 10px',
              borderRadius: 10,
              border:
                state.activePhoneTab === 'wallet'
                  ? '1px solid var(--accent-gold)'
                  : '1px solid rgba(255,255,255,0.14)',
              background:
                state.activePhoneTab === 'wallet'
                  ? 'rgba(245, 185, 66, 0.2)'
                  : 'rgba(255,255,255,0.04)',
              color: 'var(--text-main)',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            💳 Pattupetti Wallet
          </button>
          <button
            type="button"
            onClick={() => setPhoneTab('inventory')}
            style={{
              padding: '9px 10px',
              borderRadius: 10,
              border:
                state.activePhoneTab === 'inventory'
                  ? '1px solid var(--accent-gold)'
                  : '1px solid rgba(255,255,255,0.14)',
              background:
                state.activePhoneTab === 'inventory'
                  ? 'rgba(245, 185, 66, 0.2)'
                  : 'rgba(255,255,255,0.04)',
              color: 'var(--text-main)',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            🎒 Inventory ({state.inventory.length})
          </button>
        </div>

        {state.activePhoneTab === 'wallet' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
            {/* Pattupetti 4-Metric Ledger */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div
                style={{
                  background: 'rgba(245, 185, 66, 0.14)',
                  border: '1px solid rgba(245, 185, 66, 0.35)',
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Current Money</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: '#ffd56b' }}>
                  ₹{wallet.currentMoney}
                </div>
              </div>
              <div
                style={{
                  background:
                    wallet.outstandingCredit > 0
                      ? 'rgba(255, 124, 92, 0.16)'
                      : 'rgba(72, 199, 116, 0.12)',
                  border:
                    wallet.outstandingCredit > 0
                      ? '1px solid rgba(255, 124, 92, 0.45)'
                      : '1px solid rgba(72, 199, 116, 0.35)',
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Outstanding Kadam</div>
                <div
                  className="mono"
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: wallet.outstandingCredit > 0 ? '#ff8b6e' : '#73e59a',
                  }}
                >
                  ₹{wallet.outstandingCredit}
                </div>
              </div>
              <div
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '8px 12px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Money Earned</div>
                <div className="mono" style={{ fontSize: 15, fontWeight: 700, color: '#7ee8a6' }}>
                  +₹{wallet.moneyEarned}
                </div>
              </div>
              <div
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '8px 12px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Money Spent</div>
                <div className="mono" style={{ fontSize: 15, fontWeight: 700, color: '#f4c67a' }}>
                  -₹{wallet.moneySpent}
                </div>
              </div>
            </div>

            {/* Kadam Credit Repayment Section */}
            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)' }}>
                📒 Kadam Credit Book (Chandran&apos;s Chaya Kada)
              </div>
              {wallet.outstandingCredit > 0 ? (
                <>
                  <div style={{ fontSize: 12, color: '#ffd5b8', lineHeight: 1.4 }}>
                    You owe <strong>₹{wallet.outstandingCredit}</strong> in unpaid Kadam credit.
                    Unpaid balances raise town Gossip during morning wraps &amp; periodic tea-shop
                    audits!
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <button
                      type="button"
                      disabled={wallet.currentMoney < wallet.outstandingCredit}
                      onClick={() => repayCredit('all')}
                      style={{
                        flex: 1,
                        background:
                          wallet.currentMoney >= wallet.outstandingCredit
                            ? 'var(--accent-green)'
                            : 'rgba(255,255,255,0.08)',
                        color:
                          wallet.currentMoney >= wallet.outstandingCredit
                            ? '#0d1812'
                            : 'var(--text-muted)',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 12px',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      💸 Pay Full Kadam (₹{wallet.outstandingCredit})
                    </button>
                    {wallet.outstandingCredit > 10 && (
                      <button
                        type="button"
                        disabled={wallet.currentMoney < 10}
                        onClick={() => repayCredit(10)}
                        style={{
                          background:
                            wallet.currentMoney >= 10
                              ? 'rgba(245, 185, 66, 0.22)'
                              : 'rgba(255,255,255,0.08)',
                          color: wallet.currentMoney >= 10 ? '#ffd56b' : 'var(--text-muted)',
                          border: '1px solid rgba(245, 185, 66, 0.45)',
                          borderRadius: 8,
                          padding: '8px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        Pay ₹10
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div style={{ fontSize: 12, color: '#9ee6b8' }}>
                  No outstanding Kadam credit! Your name is spotless on Chandrettan&apos;s slate.
                </div>
              )}
            </div>

            {/* Wallet Ledger History */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                Recent Pattupetti Transactions
              </div>
              {wallet.history.map((tx) => {
                const sign = tx.kind === 'earned' ? '+' : tx.kind === 'credit_taken' ? '+Kadam ' : '-';
                const color =
                  tx.kind === 'earned'
                    ? '#7ee8a6'
                    : tx.kind === 'credit_taken'
                      ? '#ff9d78'
                      : tx.kind === 'credit_repaid'
                        ? '#7ad3ff'
                        : '#f5c77e';
                return (
                  <div
                    key={tx.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 8,
                      padding: '6px 10px',
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>{tx.label}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{tx.timeLabel}</div>
                    </div>
                    <span className="mono" style={{ color, fontWeight: 700 }}>
                      {sign}₹{tx.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
            {/* Category Filter Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 999,
                    border:
                      filter === opt.id
                        ? '1px solid var(--accent-gold)'
                        : '1px solid rgba(255,255,255,0.14)',
                    background:
                      filter === opt.id ? 'rgba(245, 185, 66, 0.2)' : 'rgba(255,255,255,0.04)',
                    color: 'var(--text-main)',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {filteredItems.length === 0 ? (
              <div
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: 12,
                  padding: 18,
                  textAlign: 'center',
                  fontSize: 13,
                  color: 'var(--text-muted)',
                }}
              >
                No items in this category yet. Visit Chandran&apos;s Tea Shop, Chanthapadi Market,
                or accept errands to fill your bag!
              </div>
            ) : (
              filteredItems.map((item) => {
                const isEquippedCosmetic =
                  item.category === 'cosmetic' && state.equippedCosmeticIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: isEquippedCosmetic
                        ? '1px solid rgba(72, 199, 116, 0.65)'
                        : '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-main)' }}>
                        {item.name} {item.quantity > 1 ? `×${item.quantity}` : ''}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: 'rgba(245, 185, 66, 0.16)',
                          color: '#ffd56b',
                        }}
                      >
                        {INVENTORY_CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: '#cfe0d6', lineHeight: 1.4, margin: 0 }}>
                      {item.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => useInventoryItem(item.id)}
                        style={{
                          background: isEquippedCosmetic
                            ? 'rgba(72, 199, 116, 0.22)'
                            : 'rgba(245, 185, 66, 0.2)',
                          border: isEquippedCosmetic
                            ? '1px solid rgba(72, 199, 116, 0.55)'
                            : '1px solid rgba(245, 185, 66, 0.48)',
                          color: isEquippedCosmetic ? '#b6f7cc' : '#ffe399',
                          borderRadius: 8,
                          padding: '5px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {item.category === 'cosmetic'
                          ? isEquippedCosmetic
                            ? '✓ Equipped (Click to Unequip)'
                            : 'Equip Outfit'
                          : item.actionLabel ?? 'Inspect Item'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
