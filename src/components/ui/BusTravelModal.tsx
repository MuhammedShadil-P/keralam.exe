import { KSRTC_BUS_ROUTES } from '../../data/homeDecor';
import { useGameStore } from '../../state/gameStore';

export function BusTravelModal() {
  const { state, closeMiniGame, rideKsrtcBus } = useGameStore();
  if (state.activeMiniGame !== 'bus_travel') return null;

  const hasVintageTicket = state.collectedItemIds.includes('collectible_bus_ticket');

  return (
    <div
      role="dialog"
      aria-label="KSRTC Town Shuttle Routes"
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
        className="hud-panel"
        style={{
          width: 'min(94vw, 520px)',
          borderRadius: 18,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#fca5a5' }}>
              🚌 KSRTC Town Shuttle Dispatch
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {hasVintageTicket
                ? 'Vintage Collector Pass Active — Free Rides Across Kavala!'
                : `Flat Fare: ₹10 • Wallet Cash: ₹${state.wallet.currentMoney}`}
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {KSRTC_BUS_ROUTES.map((route) => {
            const actualFare = hasVintageTicket ? 0 : route.fare;
            const canAfford = state.wallet.currentMoney >= actualFare;
            return (
              <div
                key={route.id}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--accent-gold)' }}>
                    {route.name}{' '}
                    <span style={{ fontSize: 11.5, color: '#ffd56b', fontWeight: 500 }}>
                      ({route.malayalamName})
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {route.description}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() =>
                    rideKsrtcBus({
                      stopId: route.id,
                      fare: route.fare,
                      targetPos: route.arrivalPos,
                      targetYaw: route.arrivalYaw,
                      stopName: route.name,
                      isHomeRoute: route.isHomeRoute,
                    })
                  }
                  style={{
                    background: canAfford ? 'rgba(201, 55, 44, 0.85)' : 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(254, 202, 202, 0.45)',
                    color: canAfford ? '#fff' : 'var(--text-muted)',
                    borderRadius: 8,
                    padding: '7px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {actualFare === 0 ? 'Board (FREE)' : `Board (₹${actualFare})`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
