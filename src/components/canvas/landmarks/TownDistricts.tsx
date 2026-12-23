import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, type Group } from 'three';
import {
  CANAL_MAIN_BRIDGE_Z,
  CANAL_SOUTH_BRIDGE_Z,
  CANAL_X,
  FESTIVAL_GROUND_POS,
  FOOTBALL_GROUND_POS,
  MARKET_CENTER_POS,
} from '../../../data/worldData';
import { computeFestivalReadiness } from '../../../data/story';
import { useGameStore } from '../../../state/gameStore';
import {
  BRIDGE_DECK_HEIGHT,
  BRIDGE_RAMP_LENGTH,
  FESTIVAL_TERRACE_HEIGHT,
} from '../../../systems/terrain';
import { getLateriteWallTexture } from '../../../systems/textures';
import { SignBoard } from '../SignBoard';

export function KavalaJunctionProps() {
  return (
    <group>
      {/* Central Junction Plaza */}
      <mesh position={[0, 0.018, 0]} receiveShadow>
        <cylinderGeometry args={[5.5, 5.7, 0.024, 24]} />
        <meshStandardMaterial color="#a65a3c" roughness={0.92} />
      </mesh>

      {/* Directional Malayalam Junction Signpost */}
      <group position={[-4.5, 0, 4.5]}>
        <mesh position={[0, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 2.3, 8]} />
          <meshStandardMaterial color="#3c443e" roughness={0.7} />
        </mesh>
        <SignBoard
          position={[0, 2.08, 0]}
          rotationY={Math.PI * 0.25}
          width={2.45}
          height={0.66}
          title="കവല ജംഗ്ഷൻ"
          subtitle="ചായക്കട ↗  •  വായനശാല ↑  •  മാർക്കറ്റ് →"
          bgColor="#163b2a"
          borderColor="#f5f1e1"
        />
      </group>

      {/* Vintage Red Kerala Postbox & Yellow Milestone (Image 1 props) */}
      <group position={[4.1, 0, -4.1]}>
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.24, 1.36, 12]} />
          <meshStandardMaterial color="#b52822" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.4, 0]} castShadow>
          <sphereGeometry args={[0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#961e19" roughness={0.6} />
        </mesh>
      </group>

      <group position={[4.6, 0, 4.6]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.42, 0.7, 0.24]} />
          <meshStandardMaterial color="#f2c438" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.44, 0.24, 0.26]} />
          <meshStandardMaterial color="#e8e3d5" roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}

export function SmallMarket() {
  const stalls = [
    { zOffset: -4.3, awning: '#b83d2a', title: 'പച്ചക്കറി കട', subtitle: 'Vegetables & Plantains' },
    { zOffset: 0, awning: '#2a6e46', title: 'പലചരക്ക് സ്റ്റാൾ', subtitle: 'Spices & Provisions' },
    { zOffset: 4.3, awning: '#2f5885', title: 'മൺപാത്ര കട', subtitle: 'Clay Pots & Baskets' },
  ];

  return (
    <group position={[MARKET_CENTER_POS[0], 0, MARKET_CENTER_POS[2]]}>
      {/* Packed laterite market courtyard */}
      <mesh position={[-3.2, 0.015, 0]} receiveShadow>
        <boxGeometry args={[12.5, 0.03, 15.0]} />
        <meshStandardMaterial color="#9e6244" roughness={0.94} />
      </mesh>

      <SignBoard
        position={[-4.5, 3.1, -6.4]}
        rotationY={-Math.PI / 2}
        width={3.8}
        height={0.78}
        title="ചെറിയ മാർക്കറ്റ്"
        subtitle="CHANTHAPADI SMALL MARKET"
        bgColor="#2a3d2d"
        borderColor="#f5b942"
      />

      {/* Interactive Variety & Cosmetics Shop Ring at Stall 2 */}
      <mesh position={[-2.5, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 1.08, 24]} />
        <meshStandardMaterial
          color="#f5c642"
          emissive="#f59e0b"
          emissiveIntensity={0.8}
          side={DoubleSide}
        />
      </mesh>

      {stalls.map((stall, idx) => (
        <group key={idx} position={[1.6, 0, stall.zOffset]}>
          {/* Counter */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.9, 3.0]} />
            <meshStandardMaterial color="#704a2c" roughness={0.85} />
          </mesh>
          {/* Corner poles */}
          {[
            [-1.3, -1.4],
            [-1.3, 1.4],
            [1.3, -1.4],
            [1.3, 1.4],
          ].map((p, pi) => (
            <mesh key={pi} position={[p[0]!, 1.35, p[1]!]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 2.7, 6]} />
              <meshStandardMaterial color="#4a3121" roughness={0.85} />
            </mesh>
          ))}
          {/* Sloped cloth awning */}
          <mesh position={[-0.2, 2.55, 0]} rotation={[0, 0, 0.22]} castShadow>
            <boxGeometry args={[3.5, 0.1, 3.4]} />
            <meshStandardMaterial color={stall.awning} roughness={0.85} />
          </mesh>
          {/* Goods on stall counter */}
          <mesh position={[-0.5, 1.05, -0.5]} castShadow>
            <boxGeometry args={[0.7, 0.3, 0.7]} />
            <meshStandardMaterial color={idx === 0 ? '#5fa336' : '#a88352'} roughness={0.85} />
          </mesh>
          <mesh position={[-0.5, 1.08, 0.5]} castShadow>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color={idx === 2 ? '#b35532' : '#ebc23b'} roughness={0.8} />
          </mesh>
          <SignBoard
            position={[-1.45, 2.15, 0]}
            rotationY={-Math.PI / 2}
            width={2.5}
            height={0.55}
            title={stall.title}
            subtitle={stall.subtitle}
            bgColor="#1c2921"
            borderColor="#f5e6ba"
          />
        </group>
      ))}
    </group>
  );
}

export function FootballGround() {
  return (
    <group position={[FOOTBALL_GROUND_POS[0], 0, FOOTBALL_GROUND_POS[2]]}>
      {/* Sandy-grass pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial color="#58873d" roughness={0.95} />
      </mesh>
      {/* Worn penalty dirt patches */}
      {[-8.2, 8.2].map((px, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[px, 0.02, 0]} receiveShadow>
          <planeGeometry args={[3.2, 7.0]} />
          <meshStandardMaterial color="#8d724e" roughness={0.96} />
        </mesh>
      ))}

      {/* White chalk pitch markings */}
      {[
        [0, -7.4, 20.0, 0.12],
        [0, 7.4, 20.0, 0.12],
        [-10.0, 0, 0.12, 14.8],
        [10.0, 0, 0.12, 14.8],
        [0, 0, 0.12, 14.8],
      ].map((line, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[line[0]!, 0.025, line[1]!]}>
          <planeGeometry args={[line[2]!, line[3]!]} />
          <meshBasicMaterial color="#f5f4ee" />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[2.3, 2.44, 32]} />
        <meshBasicMaterial color="#f5f4ee" />
      </mesh>

      {/* Center football */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#f2f2ee" roughness={0.5} />
      </mesh>

      {/* West & East Goalposts */}
      {[-9.7, 9.7].map((gx, gi) => (
        <group key={gi} position={[gx, 0, 0]}>
          <mesh position={[0, 1.15, -2.5]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 2.3, 8]} />
            <meshStandardMaterial color="#f5f5f5" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.15, 2.5]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 2.3, 8]} />
            <meshStandardMaterial color="#f5f5f5" roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.28, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 5.1, 8]} />
            <meshStandardMaterial color="#f5f5f5" roughness={0.5} />
          </mesh>
          {/* Net */}
          <mesh position={[gi === 0 ? -0.65 : 0.65, 1.14, 0]}>
            <boxGeometry args={[1.3, 2.25, 5.0]} />
            <meshStandardMaterial color="#e8eef2" wireframe transparent opacity={0.45} />
          </mesh>
        </group>
      ))}

      {/* Spectator Bench & Sign */}
      <mesh position={[0, 0.35, -9.4]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.14, 0.65]} />
        <meshStandardMaterial color="#6e4429" roughness={0.85} />
      </mesh>
      <SignBoard
        position={[0, 1.65, -9.6]}
        width={4.0}
        height={0.75}
        title="ഫുട്ബോൾ ഗ്രൗണ്ട്"
        subtitle="PANCHAYAT FOOTBALL GROUND"
        bgColor="#183823"
        borderColor="#f5f1e1"
      />
      {/* Local Navodaya Club Sevens Banner & Match Poster */}
      <SignBoard
        position={[-5.4, 1.7, -9.5]}
        width={2.6}
        height={0.68}
        title="നവോദയ സ്പോർട്സ് ക്ലബ്"
        subtitle="SEVENS TOURNAMENT 2026"
        bgColor="#7d1f18"
        borderColor="#ffd24c"
      />
      <SignBoard
        position={[5.4, 1.7, -9.5]}
        width={2.3}
        height={0.68}
        title="കവല ഇലവൻ"
        subtitle="EVENING MATCH • FREE ENTRY"
        bgColor="#1e3a5f"
        borderColor="#f5e6ba"
      />
    </group>
  );
}

export function CanalAndBridges() {
  const { state } = useGameStore();
  const isWet = state.weather !== 'clear';
  const lateriteTex = useMemo(() => getLateriteWallTexture(), []);

  const bridges = [CANAL_MAIN_BRIDGE_Z, CANAL_SOUTH_BRIDGE_Z];

  return (
    <group>
      {/* Canal water bed with specular sky reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CANAL_X, 0.02, 0]} receiveShadow>
        <planeGeometry args={[9.2, 114]} />
        <meshStandardMaterial
          color={isWet ? '#1f5b58' : '#296e6a'}
          roughness={0.06}
          metalness={0.34}
        />
      </mesh>

      {/* Duckweed green mats & wetland reeds (Image 1 foreground vibe) */}
      {[-42, -26, -12, 10, 34, 46].map((wz, i) => (
        <group key={i} position={[CANAL_X + (i % 2 === 0 ? -2.1 : 2.1), 0.035, wz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.8, 12]} />
            <meshStandardMaterial color="#4e8a3b" roughness={0.9} />
          </mesh>
          {/* Wetland reeds / taro cluster */}
          <mesh position={[0, 0.42, 0]}>
            <coneGeometry args={[0.45, 0.9, 6]} />
            <meshStandardMaterial color="#588f34" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* White egrets perched along the canal edge */}
      {[-6.5, 9.5, 29.0].map((ez, i) => (
        <group key={i} position={[CANAL_X + 4.9, 0.25, ez]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#f7f7f2" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.45, 0.08]} castShadow>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#f7f7f2" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Stone/laterite retaining curbs along both canal banks */}
      {[-29.2, -38.8].map((bx, i) => (
        <mesh key={i} position={[bx, 0.16, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.55, 0.34, 112]} />
          <meshStandardMaterial map={lateriteTex} roughness={0.92} />
        </mesh>
      ))}

      {/* Walkable Sloped Wooden-Railed Culvert Bridges */}
      {bridges.map((bz, bi) => {
        const rampAngle = Math.atan2(BRIDGE_DECK_HEIGHT, BRIDGE_RAMP_LENGTH);
        const rampHyp = Math.hypot(BRIDGE_DECK_HEIGHT, BRIDGE_RAMP_LENGTH);
        return (
          <group key={bi} position={[CANAL_X, 0, bz]}>
            {/* Flat elevated bridge deck */}
            <mesh position={[0, BRIDGE_DECK_HEIGHT - 0.08, 0]} receiveShadow castShadow>
              <boxGeometry args={[9.2, 0.16, 5.5]} />
              <meshStandardMaterial color="#877f73" roughness={0.9} />
            </mesh>
            {/* West & East smooth approach ramps */}
            <mesh
              position={[-4.5 - BRIDGE_RAMP_LENGTH * 0.5, BRIDGE_DECK_HEIGHT * 0.5 - 0.06, 0]}
              rotation={[0, 0, rampAngle]}
              receiveShadow
            >
              <boxGeometry args={[rampHyp + 0.1, 0.14, 5.4]} />
              <meshStandardMaterial color="#8f5b3f" roughness={0.92} />
            </mesh>
            <mesh
              position={[4.5 + BRIDGE_RAMP_LENGTH * 0.5, BRIDGE_DECK_HEIGHT * 0.5 - 0.06, 0]}
              rotation={[0, 0, -rampAngle]}
              receiveShadow
            >
              <boxGeometry args={[rampHyp + 0.1, 0.14, 5.4]} />
              <meshStandardMaterial color="#8f5b3f" roughness={0.92} />
            </mesh>

            {[-2.85, 2.85].map((rz, ri) => (
              <group key={ri} position={[0, BRIDGE_DECK_HEIGHT, rz]}>
                <mesh position={[0, 0.55, 0]} castShadow>
                  <boxGeometry args={[9.4, 0.1, 0.12]} />
                  <meshStandardMaterial color="#4f3524" roughness={0.85} />
                </mesh>
                {[-4.2, -1.4, 1.4, 4.2].map((px, pi) => (
                  <mesh key={pi} position={[px, 0.42, 0]} castShadow>
                    <boxGeometry args={[0.16, 0.85, 0.16]} />
                    <meshStandardMaterial color="#4f3524" roughness={0.85} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        );
      })}

      <SignBoard
        position={[CANAL_X + 5.4, 1.55, -3.5]}
        rotationY={Math.PI * 0.25}
        width={2.5}
        height={0.58}
        title="കനാൽ പാലം"
        subtitle="CANAL & RIVERSIDE"
        bgColor="#1c403c"
        borderColor="#e9dfc4"
      />
    </group>
  );
}

export function FestivalGround() {
  const { state } = useGameStore();
  const isPowerCut = (state.eventManager.activeEvents.power_cut ?? 0) > 0;
  const isEvening = state.timeOfDay === 'evening' || state.timeOfDay === 'night';
  const festivalReadiness = computeFestivalReadiness({
    questStates: state.questStates,
    discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
    festivalTasksCompleted: state.festivalTasksCompleted,
    carromWins: state.carromWins,
    footballGoalsScored: state.footballGoalsScored,
  });
  const ending = state.worldMemory.endingUnlocked;
  const earnedEnding = state.worldMemory.earnedEnding ?? null;
  const showFestivalDecor =
    isEvening ||
    festivalReadiness >= 30 ||
    state.worldMemory.storyChapter >= 4 ||
    state.questStates.current_poyee_kavala?.status === 'active' ||
    state.questStates.festival_mic_disaster?.status === 'active';
  const showFolkCrowd =
    earnedEnding !== 'forgotten' &&
    (festivalReadiness >= 45 || state.worldMemory.storyChapter >= 4 || ending !== null);
  const electricBulbsOn = isEvening && !isPowerCut;
  const bulbColors = ['#ff5a36', '#ffd23f', '#42d674', '#ff7ae2', '#42b8ff'];
  const crowdRef = useRef<Group>(null);
  const performersRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crowdRef.current && showFolkCrowd) {
      crowdRef.current.children.forEach((child, idx) => {
        child.position.y = FESTIVAL_TERRACE_HEIGHT + Math.abs(Math.sin(t * 4.2 + idx * 1.1)) * 0.12;
      });
    }
    if (performersRef.current && showFolkCrowd) {
      performersRef.current.children.forEach((child, idx) => {
        child.rotation.z = Math.sin(t * 6.5 + idx * 1.5) * 0.12;
      });
    }
  });

  const terraceRampAngle = Math.atan2(FESTIVAL_TERRACE_HEIGHT, 2.8);

  return (
    <group position={[FESTIVAL_GROUND_POS[0], 0, FESTIVAL_GROUND_POS[2]]}>
      {/* Raised sandy festival terrace plateau */}
      <mesh position={[0, FESTIVAL_TERRACE_HEIGHT * 0.5, 0]} receiveShadow>
        <boxGeometry args={[17.4, FESTIVAL_TERRACE_HEIGHT, 16.4]} />
        <meshStandardMaterial color="#b3895b" roughness={0.94} />
      </mesh>
      {/* Front & side gentle bevel slopes matching terrain.ts */}
      <mesh
        position={[0, FESTIVAL_TERRACE_HEIGHT * 0.5 - 0.04, 9.4]}
        rotation={[terraceRampAngle, 0, 0]}
        receiveShadow
      >
        <boxGeometry args={[17.4, 0.14, 3.1]} />
        <meshStandardMaterial color="#a67c50" roughness={0.94} />
      </mesh>
      <mesh
        position={[-9.9, FESTIVAL_TERRACE_HEIGHT * 0.5 - 0.04, 0]}
        rotation={[0, 0, terraceRampAngle]}
        receiveShadow
      >
        <boxGeometry args={[3.1, 0.14, 16.4]} />
        <meshStandardMaterial color="#a67c50" roughness={0.94} />
      </mesh>
      <mesh
        position={[9.9, FESTIVAL_TERRACE_HEIGHT * 0.5 - 0.04, 0]}
        rotation={[0, 0, -terraceRampAngle]}
        receiveShadow
      >
        <boxGeometry args={[3.1, 0.14, 16.4]} />
        <meshStandardMaterial color="#a67c50" roughness={0.94} />
      </mesh>

      {/* Entrance Archway (at local z = +10 -> world z = -29.5) */}
      <group position={[0, FESTIVAL_TERRACE_HEIGHT * 0.65, 10.0]}>
        <mesh position={[-2.9, 1.8, 0]} castShadow>
          <boxGeometry args={[0.7, 3.6, 0.7]} />
          <meshStandardMaterial color="#c4452b" roughness={0.8} />
        </mesh>
        <mesh position={[2.9, 1.8, 0]} castShadow>
          <boxGeometry args={[0.7, 3.6, 0.7]} />
          <meshStandardMaterial color="#c4452b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.65, 0]} castShadow>
          <boxGeometry args={[6.9, 0.45, 0.8]} />
          <meshStandardMaterial color="#d4a23d" roughness={0.75} />
        </mesh>
        <SignBoard
          position={[0, 3.65, 0.45]}
          width={4.2}
          height={0.76}
          title={
            earnedEnding === 'forgotten'
              ? 'ഉത്സവ രാത്രി • നിശ്ശബ്ദ വിളക്കുകൾ'
              : ending
                ? 'ഉത്സവ സമാപനം • VELLIMALA'
                : 'ഉത്സവ പറമ്പ്'
          }
          subtitle={
            earnedEnding === 'village_legend'
              ? 'NAADINTE NAYAKAN • VILLAGE LEGEND'
              : earnedEnding === 'truth'
                ? 'SATHYAM • 1998 TRUTH REVEALED'
                : earnedEnding === 'homecoming'
                  ? 'THIRICHUVARAVU • HOME AT LAST'
                  : earnedEnding === 'forgotten'
                    ? 'UTSAVA NIGHT • QUIET LANTERNS'
                    : ending === 'heritage_library'
                      ? 'UTSAVA • HERITAGE LIBRARY DEDICATION'
                      : ending === 'youth_cultural_hub'
                        ? 'UTSAVA • KAVALA YOUTH CULTURAL HUB'
                        : ending === 'quiet_archive'
                          ? 'UTSAVA • KEEPER OF QUIET MONSOONS'
                          : ending === 'village_tea_cooperative'
                            ? 'UTSAVA • CHAYA CO-OP & PEOPLE’S HALL'
                            : `UTSAVA FESTIVAL GROUND (${festivalReadiness}% READY)`
          }
          bgColor="#7d1f18"
          borderColor="#ffd24c"
        />
      </group>

      {/* Dynamic Chenda Folk Performers on Stage (Readiness >= 45% / Ch 4+ / Finale) */}
      {showFolkCrowd && (
        <group ref={performersRef} position={[0, FESTIVAL_TERRACE_HEIGHT + 0.85, -6.0]}>
          {[-1.6, 1.6].map((px, pi) => (
            <group key={`performer_${pi}`} position={[px, 0, -0.55]}>
              <mesh position={[0, 0.48, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.24, 0.92, 8]} />
                <meshStandardMaterial color={pi === 0 ? '#f6f3e8' : '#b83d2a'} roughness={0.8} />
              </mesh>
              <mesh position={[0, 1.08, 0]} castShadow>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial color="#8f5938" roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Dynamic Utsava Applause Crowd around Nilavilakku */}
      {showFolkCrowd && (
        <group ref={crowdRef}>
          {[
            [-3.8, 1.8, '#e09f3e'],
            [-3.2, -0.8, '#37827d'],
            [3.8, 1.6, '#c94338'],
            [3.2, -1.0, '#4e8a7c'],
            [-4.6, 4.0, '#8c4b68'],
            [4.5, 4.1, '#2d6a4f'],
          ].map(([cx, cz, shirt], idx) => (
            <group key={`crowd_${idx}`} position={[cx as number, FESTIVAL_TERRACE_HEIGHT, cz as number]}>
              <mesh position={[0, 0.36, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.2, 0.7, 8]} />
                <meshStandardMaterial color="#f5f2e8" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.92, 0]} castShadow>
                <boxGeometry args={[0.38, 0.5, 0.24]} />
                <meshStandardMaterial color={shirt as string} roughness={0.8} />
              </mesh>
              <mesh position={[0, 1.32, 0]} castShadow>
                <sphereGeometry args={[0.15, 10, 10]} />
                <meshStandardMaterial color="#9c6644" roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Center Stone Pedestal + Golden Nilavilakku Lamp */}
      <group position={[0, FESTIVAL_TERRACE_HEIGHT, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.72, 0.7, 12]} />
          <meshStandardMaterial color="#6b665e" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.28, 1.15, 12]} />
          <meshStandardMaterial color="#e0aa36" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.88, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial
            color="#ffe58c"
            emissive="#ff9c2a"
            emissiveIntensity={isEvening ? 2.8 : 1.0}
          />
        </mesh>
        {isEvening && (
          <pointLight position={[0, 2.2, 0]} color="#ffaa42" intensity={3.8} distance={18} />
        )}
      </group>

      {/* Chenda Drum Stage at back + Royal-Blue Backdrop & Red Stage Carpet */}
      <group position={[0, FESTIVAL_TERRACE_HEIGHT, -6.0]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.8, 3.2]} />
          <meshStandardMaterial color="#8f3f29" roughness={0.85} />
        </mesh>
        {/* Red velvet stage carpet */}
        <mesh position={[0, 0.81, 0.2]}>
          <boxGeometry args={[6.3, 0.03, 2.6]} />
          <meshStandardMaterial color="#a62424" roughness={0.8} />
        </mesh>
        {/* Royal-blue draped backdrop curtain */}
        <mesh position={[0, 2.25, -1.42]} castShadow>
          <boxGeometry args={[6.9, 3.0, 0.14]} />
          <meshStandardMaterial color="#1d3d82" roughness={0.82} />
        </mesh>
        <SignBoard
          position={[0, 2.85, -1.32]}
          width={4.6}
          height={0.78}
          title="കവല ഉത്സവ സന്ധ്യ"
          subtitle="SOUND & MIC CHECK STAGE"
          bgColor="#7d1f49"
          borderColor="#ffd24c"
        />
        {[-1.6, 1.6].map((cx, i) => (
          <mesh key={i} position={[cx, 1.15, -0.3]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.72, 12]} />
            <meshStandardMaterial color="#5e321a" roughness={0.75} />
          </mesh>
        ))}
        {/* Stage horn loudspeakers */}
        {[-2.8, 2.8].map((sx, i) => (
          <group key={i} position={[sx, 1.45, 0.8]}>
            <mesh castShadow>
              <boxGeometry args={[0.55, 0.9, 0.48]} />
              <meshStandardMaterial color="#23252a" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Playable Festival Mic Check Podium (in front of stage at FESTIVAL_MIC_POS) */}
      <group position={[0, FESTIVAL_TERRACE_HEIGHT, -3.5]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[0.74, 1.12, 0.52]} />
          <meshStandardMaterial color="#5c361d" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[0.84, 0.07, 0.62]} />
          <meshStandardMaterial color="#734525" roughness={0.75} />
        </mesh>
        {/* Gooseneck Mic & Head */}
        <mesh position={[0, 1.32, 0.1]} rotation={[-0.25, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.025, 0.34, 8]} />
          <meshStandardMaterial color="#1f2329" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.48, 0.04]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#a6adb8" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.02, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.7, 24]} />
          <meshStandardMaterial
            color="#f5c642"
            emissive="#f59e0b"
            emissiveIntensity={0.85}
            side={DoubleSide}
          />
        </mesh>
      </group>

      {/* Colorful Festival Bunting Bulbs + Respectful Cultural Harmony Lamps & Marigold Thoranam */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh
          key={i}
          position={[-6.8 + i * 1.5, 3.35 - Math.sin((i / 9) * Math.PI) * 0.45, -1.5]}
        >
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial
            color={bulbColors[i % bulbColors.length]}
            emissive={bulbColors[i % bulbColors.length]}
            emissiveIntensity={electricBulbsOn ? 1.8 : 0.05}
          />
        </mesh>
      ))}

      {/* Twin Laterite Cultural Oil-Lamp Pillars (respectful temple/mosque harmony lighting) */}
      {[-5.2, 5.2].map((lx, li) => (
        <group key={`harmony_lamp_${li}`} position={[lx, FESTIVAL_TERRACE_HEIGHT, 6.2]}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.3, 1.1, 10]} />
            <meshStandardMaterial color="#8a503a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.18, 0.14, 0.3, 10]} />
            <meshStandardMaterial color="#d4a23d" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial
              color="#ffe8a6"
              emissive="#ff9c2a"
              emissiveIntensity={showFestivalDecor ? 2.2 : 0.35}
            />
          </mesh>
        </group>
      ))}

      {/* Dynamic Special-Event Festival Decorations (Marigold Thoranam & Colored Drapes) */}
      {showFestivalDecor && (
        <group position={[0, FESTIVAL_TERRACE_HEIGHT, 0]}>
          {[-2.4, -1.2, 0, 1.2, 2.4].map((gx, gi) => (
            <mesh key={`marigold_${gi}`} position={[gx, 2.55 - Math.abs(gx) * 0.06, 9.95]}>
              <sphereGeometry args={[0.16, 8, 8]} />
              <meshStandardMaterial
                color={gi % 2 === 0 ? '#f59e0b' : '#f97316'}
                roughness={0.5}
              />
            </mesh>
          ))}
          {[-5.5, -2.8, 2.8, 5.5].map((fx, fi) => (
            <mesh key={`flag_${fi}`} position={[fx, 2.8, -5.2]} castShadow>
              <coneGeometry args={[0.28, 0.72, 4]} />
              <meshStandardMaterial
                color={fi % 2 === 0 ? '#e11d48' : '#eab308'}
                roughness={0.65}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
