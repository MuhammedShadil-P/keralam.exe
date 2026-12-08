import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { isShopOpenNow } from '../../data/items';
import { TEA_SHOP_COUNTER_POS } from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import {
  playTeaShopClinkSound,
  playThunderSound,
  updateRainAmbience,
  updateTeaShopAmbience,
} from '../../systems/audio';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';

/**
 * Drives continuous environmental Web Audio beds (rain, thunder, Chaya Kada kettle & glass clinks)
 * based on live weather, shop hours, pause/menu state, and player distance from the tea shop.
 */
export function AmbienceAudioController() {
  const { state } = useGameStore();
  const stateRef = useRef(state);
  stateRef.current = state;

  const thunderTimerRef = useRef(9.0);
  const teaClinkTimerRef = useRef(4.5);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const current = stateRef.current;
    const isSilentState = current.isPaused || current.isMainMenuOpen;

    updateRainAmbience(current.weather, current.settings.rainEffectsEnabled, isSilentState);

    const dx = LIVE_PLAYER_POS.x - TEA_SHOP_COUNTER_POS[0];
    const dz = LIVE_PLAYER_POS.z - TEA_SHOP_COUNTER_POS[2];
    const distToTeaShop = Math.hypot(dx, dz);
    const teaOpen = isShopOpenNow('chaya_kada', current.timeOfDay);
    const teaProximity = current.isSittingAtBench ? 1 : Math.max(0, 1 - distToTeaShop / 14);
    updateTeaShopAmbience(teaProximity, teaOpen, isSilentState);

    if (isSilentState) return;

    if (current.weather === 'heavy_rain' && current.settings.rainEffectsEnabled) {
      thunderTimerRef.current -= dt;
      if (thunderTimerRef.current <= 0) {
        playThunderSound();
        thunderTimerRef.current = 14 + Math.random() * 12;
      }
    } else {
      thunderTimerRef.current = Math.min(thunderTimerRef.current, 6);
    }

    if (teaOpen && teaProximity > 0.25) {
      teaClinkTimerRef.current -= dt;
      if (teaClinkTimerRef.current <= 0) {
        playTeaShopClinkSound();
        teaClinkTimerRef.current = 4.5 + Math.random() * 4.5;
      }
    }
  });

  return null;
}
