import {
  INVENTORY_CATEGORY_LABELS,
  isShopOpenNow,
  SHOP_CATALOG,
  SHOP_METADATA,
} from '../../data/items';
import { useGameStore } from '../../state/gameStore';

export function ShopModal() {
  const { state, closeShop, buyShopItem, repayCredit } = useGameStore();

  if (!state.activeShopId || state.isPaused || state.activeMiniGame !== null) {
    return null;
  }

  const shopId = state.activeShopId;
  const meta = SHOP_METADATA[shopId];
  const isOpenNow = isShopOpenNow(shopId, state.timeOfDay);
  const items = SHOP_CATALOG.filter((item) => item.shopId === shopId);
  const { wallet } = state;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 10, 8, 0.74)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 33,
      }}
    >
      <div
        role="dialog"
        aria-label={meta.title}
        style={{
          width: '100%',
          maxWidth: 620,
          maxHeight: '88vh',
          background: 'linear-gradient(180deg, #16241c 0%, #0f1712 100%)',
          border: '2px solid rgba(245, 185, 66, 0.55)',
          borderRadius: 18,
          padding: 20,
          boxShadow: '0 24px 60px rgba(0,0,0,0.72)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            paddingBottom: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-gold)' }}>
              🛍 {meta.title}{' '}
              <span
                style={{
                  fontSize: 10,
                  verticalAlign: 'middle',
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: isOpenNow
                    ? 'rgba(72, 199, 116, 0.22)'
                    : 'rgba(255, 107, 107, 0.22)',
                  color: isOpenNow ? '#7ee8a6' : '#ff9a9a',
                }}
              >
                {isOpenNow ? 'OPEN' : 'CLOSED (NIGHT)'}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {meta.malayalamSubtitle} • {meta.ownerName} • {meta.openHoursLabel}
            </div>
          </div>
          <button
            type="button"
            onClick={closeShop}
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
            Leave Shop [Esc]
          </button>
        </div>

        {/* Pattupetti Summary & Instant Kadam Settlement */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 10,
            padding: '8px 12px',
          }}
        >
          <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
            <span>
              Cash:{' '}
              <strong className="mono" style={{ color: 'var(--accent-gold)' }}>
                ₹{wallet.currentMoney}
              </strong>
            </span>
            <span>
              Kadam Owed:{' '}
              <strong
                className="mono"
                style={{ color: wallet.outstandingCredit > 0 ? '#ff8b6e' : '#7ee8a6' }}
              >
                ₹{wallet.outstandingCredit}
              </strong>
            </span>
          </div>
          {wallet.outstandingCredit > 0 && (
            <button
              type="button"
              disabled={wallet.currentMoney < wallet.outstandingCredit}
              onClick={() => repayCredit('all')}
              style={{
                background:
                  wallet.currentMoney >= wallet.outstandingCredit
                    ? 'rgba(72, 199, 116, 0.22)'
                    : 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(72, 199, 116, 0.5)',
                color:
                  wallet.currentMoney >= wallet.outstandingCredit
                    ? '#bff5d1'
                    : 'var(--text-muted)',
                borderRadius: 8,
                padding: '5px 11px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              💸 Pay Off Credit (₹{wallet.outstandingCredit})
            </button>
          )}
        </div>

        {/* Shop Item Shelf */}
        {!isOpenNow && (
          <div
            style={{
              background: 'rgba(255, 107, 107, 0.14)',
              border: '1px solid rgba(255, 107, 107, 0.4)',
              color: '#ffc9c9',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            🌙 Chanthapadi Market is closed at night! Press [T] to advance to Morning or visit
            Chandran&apos;s Chaya Kada (open late night).
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
          {items.map((item) => {
            const canPayCash = wallet.currentMoney >= item.price;
            const alreadyOwnedCosmetic =
              item.category === 'cosmetic' && state.ownedCosmeticIds.includes(item.id);
            return (
              <div
                key={item.id}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-main)' }}>
                      {item.name}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 7px',
                        borderRadius: 999,
                        background: 'rgba(245, 185, 66, 0.14)',
                        color: '#ffd56b',
                      }}
                    >
                      {INVENTORY_CATEGORY_LABELS[item.category]}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#9ed6b5', marginTop: 2 }}>
                    {item.malayalamName}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                    {item.description}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {alreadyOwnedCosmetic ? (
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#7ee8a6',
                        padding: '6px 12px',
                        borderRadius: 8,
                        background: 'rgba(72, 199, 116, 0.14)',
                      }}
                    >
                      ✓ Owned
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={!isOpenNow || !canPayCash}
                        onClick={() => buyShopItem(item.id, false)}
                        style={{
                          background:
                            isOpenNow && canPayCash
                              ? 'var(--accent-gold)'
                              : 'rgba(255,255,255,0.08)',
                          color:
                            isOpenNow && canPayCash ? '#101613' : 'var(--text-muted)',
                          border: 'none',
                          borderRadius: 8,
                          padding: '7px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {!isOpenNow
                          ? 'Closed'
                          : canPayCash
                            ? `Buy Cash ₹${item.price}`
                            : `Need ₹${item.price}`}
                      </button>

                      {item.supportsCredit ? (
                        <button
                          type="button"
                          disabled={!isOpenNow}
                          onClick={() => buyShopItem(item.id, true)}
                          style={{
                            background: 'rgba(255, 124, 92, 0.16)',
                            border: '1px solid rgba(255, 124, 92, 0.45)',
                            color: '#ffd1bf',
                            borderRadius: 8,
                            padding: '7px 11px',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          📝 Kadam (+₹{item.price})
                        </button>
                      ) : (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Cash only</span>
                      )}
                    </>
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
