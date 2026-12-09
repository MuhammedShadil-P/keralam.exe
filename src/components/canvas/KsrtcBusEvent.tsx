import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../state/gameStore';
import { playBusEngineSound, playBusHornSound, playPuddleSplashSound } from '../../systems/audio';
import { ENVIRONMENTAL_EVENTS, isEventActive } from '../../systems/eventManager';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';
import { getGroundHeight } from '../../systems/terrain';

const ROAD_PUDDLE_XS = [-10.5, -1.5, 8.5] as const;
const BUS_LANE_Z = 1.0;

function computeBusXFromElapsed(elapsed: number, totalDuration: number): number {
  // Phase 1 (0..5s): -52 -> -10.5 (approaches KSRTC Bus Stop)
  if (elapsed < 5) {
    const t = elapsed / 5;
    return -52 + (-10.5 - -52) * t;
  }
  // Phase 2 (5..8.5s): pauses at KSRTC Bus Stop (-10.5)
  if (elapsed < 8.5) {
    return -10.5;
  }
  // Phase 3 (8.5..totalDuration): -10.5 -> +54 through Kavala Junction & Tea Shop
  const t = Math.min(1, (elapsed - 8.5) / Math.max(1, totalDuration - 8.5));
  return -10.5 + (54 - -10.5) * t;
}

export function KsrtcBusEvent() {
  const { state, tickEvents, splashPlayerFromBus } = useGameStore();
  const busGroupRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const splashGroupRef = useRef<THREE.Group>(null);
  const [splashPos, setSplashPos] = useState<[number, number, number] | null>(null);

  const tickAccumRef = useRef(0);
  const lastBusActiveRef = useRef(false);
  const triggeredPuddlesRef = useRef<Set<number>>(new Set());
  const hornDepartedRef = useRef(false);
  const engineTimerRef = useRef(0);
  const splashTimerRef = useRef(0);

  const stateRef = useRef(state);
  stateRef.current = state;

  const actionsRef = useRef({ tickEvents, splashPlayerFromBus });
  actionsRef.current = { tickEvents, splashPlayerFromBus };

  const busSignTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#9e1c18';
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = '#f5e6b8';
      ctx.fillRect(10, 74, 492, 42);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KSRTC • FAST PASSENGER', 256, 48);
      ctx.fillStyle = '#1b2024';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('കവല — തൃശ്ശൂർ • KAVALA', 256, 102);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      busSignTex.dispose();
    };
  }, [busSignTex]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const current = stateRef.current;
    if (current.isPaused || current.isMainMenuOpen) return;

    tickAccumRef.current += dt;
    if (tickAccumRef.current >= 0.5) {
      const step = tickAccumRef.current;
      tickAccumRef.current = 0;
      actionsRef.current.tickEvents(step);
    }

    if (splashTimerRef.current > 0) {
      splashTimerRef.current = Math.max(0, splashTimerRef.current - dt);
      if (splashGroupRef.current) {
        const progress = 1 - splashTimerRef.current / 0.75;
        const s = 0.6 + progress * 1.9;
        splashGroupRef.current.scale.set(s, Math.sin(progress * Math.PI) * 1.4 + 0.15, s);
      }
      if (splashTimerRef.current <= 0) {
        setSplashPos(null);
      }
    }

    const busRemaining = current.eventManager.activeEvents.ksrtc_bus ?? 0;
    const busActive = busRemaining > 0;

    if (busActive && !lastBusActiveRef.current) {
      triggeredPuddlesRef.current.clear();
      hornDepartedRef.current = false;
      engineTimerRef.current = 0;
    }
    lastBusActiveRef.current = busActive;

    if (!busActive || !busGroupRef.current) return;

    const totalDur = ENVIRONMENTAL_EVENTS.ksrtc_bus.durationSeconds;
    const elapsed = Math.max(0, totalDur - busRemaining);
    const busX = computeBusXFromElapsed(elapsed, totalDur);
    const groundY = getGroundHeight(busX, BUS_LANE_Z);
    const isStoppedAtShelter = elapsed >= 5 && elapsed < 8.5;

    busGroupRef.current.position.set(busX, groundY, BUS_LANE_Z);

    // Departing horn at Bus Stop
    if (elapsed >= 8.4 && !hornDepartedRef.current) {
      hornDepartedRef.current = true;
      playBusHornSound();
    }

    // Engine rumble when near player
    engineTimerRef.current += dt;
    if (engineTimerRef.current >= 0.7) {
      engineTimerRef.current = 0;
      if (Math.hypot(LIVE_PLAYER_POS.x - busX, LIVE_PLAYER_POS.z - BUS_LANE_Z) < 22) {
        playBusEngineSound();
      }
    }

    // Spin wheels while moving
    if (!isStoppedAtShelter) {
      for (const w of wheelRefs.current) {
        if (w) w.rotation.z -= dt * 7.5;
      }
    }

    // Rain puddle splash checks
    if (current.weather !== 'clear' && !isStoppedAtShelter) {
      ROAD_PUDDLE_XS.forEach((px, idx) => {
        if (triggeredPuddlesRef.current.has(idx)) return;
        if (Math.abs(busX - px) < 1.35) {
          triggeredPuddlesRef.current.add(idx);
          splashTimerRef.current = 0.75;
          setSplashPos([px, groundY + 0.08, BUS_LANE_Z]);
          playPuddleSplashSound();

          const playerDist = Math.hypot(
            LIVE_PLAYER_POS.x - px,
            LIVE_PLAYER_POS.z - BUS_LANE_Z,
          );
          if (playerDist <= 4.8) {
            actionsRef.current.splashPlayerFromBus();
          }
        }
      });
    }
  });

  const busActive = isEventActive(state.eventManager, 'ksrtc_bus');
  const isWet = state.weather !== 'clear';
  const headlightsOn =
    state.timeOfDay !== 'day' ||
    state.weather !== 'clear' ||
    isEventActive(state.eventManager, 'power_cut');

  return (
    <group>
      {/* Glossy Roadside Rainwater Puddles (Image 3 vibe) */}
      {isWet &&
        ROAD_PUDDLE_XS.map((px, idx) => (
          <mesh
            key={`puddle_${idx}`}
            position={[px, 0.025, BUS_LANE_Z]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <circleGeometry args={[1.95, 22]} />
            <meshStandardMaterial
              color="#3a4c57"
              roughness={0.08}
              metalness={0.55}
              transparent
              opacity={0.86}
            />
          </mesh>
        ))}

      {/* Active Tire Water Splash Burst */}
      {splashPos && (
        <group ref={splashGroupRef} position={splashPos}>
          {[-0.8, 0.8].map((sz, i) => (
            <mesh key={i} position={[0, 0.35, sz]}>
              <dodecahedronGeometry args={[0.38, 0]} />
              <meshStandardMaterial color="#cbe4f5" transparent opacity={0.72} roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}

      {/* KSRTC Red & Cream Fast Passenger Bus (Images 1 & 3) */}
      {busActive && (
        <group ref={busGroupRef} position={[-52, 0, BUS_LANE_Z]}>
          {/* Lower Crimson-Red Chassis Body */}
          <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[6.4, 1.15, 2.25]} />
            <meshStandardMaterial color="#b8221e" roughness={0.55} />
          </mesh>

          {/* Upper Cream/Pale-Yellow Window Frame & Roof Band */}
          <mesh position={[0, 2.08, 0]} castShadow>
            <boxGeometry args={[6.32, 0.92, 2.2]} />
            <meshStandardMaterial color="#f2e2b3" roughness={0.6} />
          </mesh>

          {/* Curved Cream Side Stripe Accent */}
          <mesh position={[-1.4, 1.48, 1.14]}>
            <boxGeometry args={[3.4, 0.24, 0.04]} />
            <meshStandardMaterial color="#f2e2b3" roughness={0.6} />
          </mesh>
          <mesh position={[-1.4, 1.48, -1.14]}>
            <boxGeometry args={[3.4, 0.24, 0.04]} />
            <meshStandardMaterial color="#f2e2b3" roughness={0.6} />
          </mesh>

          {/* Roof Rack & Top Red Destination Header */}
          <mesh position={[0, 2.58, 0]} castShadow>
            <boxGeometry args={[6.2, 0.14, 2.15]} />
            <meshStandardMaterial color="#b8221e" roughness={0.65} />
          </mesh>

          {/* Side Windows with Interior Cabin Light */}
          <mesh position={[0, 2.05, 0]}>
            <boxGeometry args={[5.75, 0.56, 2.24]} />
            <meshStandardMaterial
              color="#2f4352"
              emissive="#cce3f0"
              emissiveIntensity={headlightsOn ? 0.55 : 0.1}
              roughness={0.2}
            />
          </mesh>

          {/* Front Windshield & KSRTC Route Sign */}
          <mesh position={[3.18, 2.02, 0]}>
            <boxGeometry args={[0.08, 0.72, 1.92]} />
            <meshStandardMaterial color="#1f2d38" roughness={0.18} />
          </mesh>
          <mesh position={[3.22, 2.48, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.95, 0.48]} />
            <meshBasicMaterial map={busSignTex} />
          </mesh>

          {/* Front Cream Grille & Yellow KL-15 Plate */}
          <mesh position={[3.22, 1.05, 0]}>
            <boxGeometry args={[0.06, 0.48, 1.1]} />
            <meshStandardMaterial color="#f2e2b3" roughness={0.5} />
          </mesh>
          <mesh position={[3.23, 0.62, 0]}>
            <boxGeometry args={[0.06, 0.2, 0.65]} />
            <meshStandardMaterial color="#f5c638" roughness={0.5} />
          </mesh>

          {/* Twin Round Headlights (facing +X) */}
          {[-0.78, 0.78].map((hz, i) => (
            <mesh key={i} position={[3.22, 0.92, hz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 12]} />
              <meshStandardMaterial
                color="#fff2c4"
                emissive="#ffae38"
                emissiveIntensity={headlightsOn ? 2.8 : 0.2}
              />
            </mesh>
          ))}
          {headlightsOn && (
            <pointLight position={[4.2, 1.1, 0]} color="#ffbe5c" intensity={4.5} distance={16} />
          )}

          {/* 4 Wheels */}
          {[
            [-2.05, -1.06],
            [-2.05, 1.06],
            [2.05, -1.06],
            [2.05, 1.06],
          ].map((wp, wi) => (
            <mesh
              key={wi}
              ref={(el) => {
                wheelRefs.current[wi] = el;
              }}
              position={[wp[0]!, 0.44, wp[1]!]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.44, 0.44, 0.28, 14]} />
              <meshStandardMaterial color="#1f2124" roughness={0.88} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
