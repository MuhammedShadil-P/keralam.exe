import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BUS_STOP_POS,
  TEA_SHOP_POS,
  VAYANASHALA_POS,
} from '../../../data/worldData';
import { useGameStore } from '../../../state/gameStore';
import { isEventActive } from '../../../systems/eventManager';
import {
  getLateriteWallTexture,
  getTileRoofTexture,
  getWeatheredPlasterTexture,
} from '../../../systems/textures';
import type { Vec3Tuple } from '../../../types/game';
import { SignBoard } from '../SignBoard';
import { BananaPlant } from './Foliage';

export function ChandranTeaShop() {
  const { state } = useGameStore();
  const isPowerCut = isEventActive(state.eventManager, 'power_cut');
  const earnedEnding = state.worldMemory.earnedEnding ?? null;
  const isTeaShopRevived =
    state.teaPurchasedCount >= 3 ||
    (state.worldMemory.endingUnlocked !== null && earnedEnding !== 'forgotten');
  const lanternLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (lanternLightRef.current && isPowerCut) {
      lanternLightRef.current.intensity = 3.1 + Math.sin(clock.getElapsedTime() * 9.5) * 0.4;
    }
  });

  // Dynamic slate-chalkboard texture inspired by authentic Kerala shop price/news boards
  const blackboardTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1b1f22';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Wooden chalk frame & pale-blue ruled lines (Image 2 style)
      ctx.strokeStyle = '#6c492d';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

      ctx.strokeStyle = '#6fb3d2';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 62, canvas.width - 48, canvas.height - 86);
      for (let y = 128; y < canvas.height - 40; y += 64) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(canvas.width - 24, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#a8ddf5';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`CHAYA KADA NEWS • DAY ${state.dayNumber}`, canvas.width / 2, 42);

      ctx.fillStyle = '#f2f0e6';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.textAlign = 'left';
      state.morningHeadlines.slice(0, 4).forEach((item, idx) => {
        const y = 102 + idx * 64;
        const line =
          item.englishHeadline.length > 44
            ? `${item.englishHeadline.slice(0, 43)}…`
            : item.englishHeadline;
        ctx.fillText(`• ${line}`, 36, y);
      });
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [state.dayNumber, state.morningHeadlines]);

  useEffect(() => {
    return () => {
      blackboardTex.dispose();
    };
  }, [blackboardTex]);

  return (
    <group position={[TEA_SHOP_POS[0], TEA_SHOP_POS[1], TEA_SHOP_POS[2]]}>
      {/* Two-step concrete plinth (Image 3 style) */}
      <mesh position={[0, 0.1, 0.25]} receiveShadow>
        <boxGeometry args={[7.1, 0.2, 6.0]} />
        <meshStandardMaterial color="#7d7c75" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.24, 0.25]} receiveShadow>
        <boxGeometry args={[6.6, 0.12, 5.4]} />
        <meshStandardMaterial color="#918f87" roughness={0.9} />
      </mesh>

      {/* Main shop body */}
      <mesh position={[0, 1.55, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 2.55, 3.6]} />
        <meshStandardMaterial color="#d8d0bc" roughness={0.85} />
      </mesh>

      {/* Slate-teal front lower counter panel (Image 3 signature look) */}
      <mesh position={[0, 0.72, 2.52]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 0.96, 0.72]} />
        <meshStandardMaterial color="#4d6b73" roughness={0.82} />
      </mesh>
      {/* Timber counter top */}
      <mesh position={[0, 1.24, 2.52]} castShadow receiveShadow>
        <boxGeometry args={[5.68, 0.1, 0.88]} />
        <meshStandardMaterial color="#6e4327" roughness={0.72} />
      </mesh>

      {/* Timber veranda posts */}
      {[-2.8, 2.8].map((px, i) => (
        <mesh key={i} position={[px, 1.6, 2.52]} castShadow>
          <boxGeometry args={[0.18, 2.75, 0.18]} />
          <meshStandardMaterial color="#4d3121" roughness={0.85} />
        </mesh>
      ))}

      {/* Dark timber gable roof + dried palm-thatch fringe along eaves */}
      <mesh position={[0, 3.3, 0.35]} rotation={[0.24, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.3, 0.2, 6.0]} />
        <meshStandardMaterial color="#4a3123" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.66, 3.22]} rotation={[0.24, 0, 0]} castShadow>
        <boxGeometry args={[7.35, 0.18, 0.45]} />
        <meshStandardMaterial color="#cfb88d" roughness={0.95} />
      </mesh>

      {/* Twin steel tea boilers + jars + ribbed tea glasses + snack tray + yellow radio */}
      <mesh position={[-1.65, 1.56, 2.5]} castShadow>
        <cylinderGeometry args={[0.23, 0.25, 0.56, 12]} />
        <meshStandardMaterial color="#c9d2d6" metalness={0.7} roughness={0.28} />
      </mesh>
      <mesh position={[-1.05, 1.52, 2.5]} castShadow>
        <cylinderGeometry args={[0.19, 0.21, 0.48, 12]} />
        <meshStandardMaterial color="#d9a13b" metalness={0.65} roughness={0.3} />
      </mesh>
      {/* Glass chaya tumblers & banana-leaf vada plate on counter (scales as Chaya Kada revives!) */}
      {(isTeaShopRevived ? [-0.22, -0.06, 0.48] : [-0.22]).map((tx, idx) => (
        <mesh key={`tea_glass_${idx}`} position={[tx, 1.35, 2.66]} castShadow>
          <cylinderGeometry args={[0.045, 0.036, 0.13, 8]} />
          <meshStandardMaterial color="#c87a32" transparent opacity={0.85} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[-0.65, 1.31, 2.68]}>
        <cylinderGeometry args={[0.16, 0.14, 0.03, 10]} />
        <meshStandardMaterial color="#3c7a36" roughness={0.7} />
      </mesh>
      {(isTeaShopRevived ? [-0.7, -0.6] : [-0.65]).map((vx, i) => (
        <mesh key={`cnt_vada_${i}`} position={[vx, 1.35, 2.68]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.038, 0.016, 6, 10]} />
          <meshStandardMaterial color="#d98c2b" roughness={0.6} />
        </mesh>
      ))}
      {isTeaShopRevived && (
        <pointLight position={[0, 2.25, 2.9]} color="#ffd48a" intensity={1.15} distance={7.5} decay={1.8} />
      )}
      {/* Newspaper headlines stack on Tea Bench corner */}
      <group position={[-2.25, 0.47, 3.8]} rotation={[0, 0.18, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.04, 0.28]} />
          <meshStandardMaterial color="#e8e2d2" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.025, -0.06]}>
          <boxGeometry args={[0.32, 0.008, 0.08]} />
          <meshStandardMaterial color="#232924" roughness={0.9} />
        </mesh>
      </group>
      <mesh position={[-0.45, 1.47, 2.52]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.38, 10]} />
        <meshStandardMaterial color="#e6f4f7" transparent opacity={0.78} roughness={0.15} />
      </mesh>
      {/* Yellow vintage radio */}
      <mesh position={[0.18, 1.42, 2.52]} castShadow>
        <boxGeometry args={[0.32, 0.22, 0.14]} />
        <meshStandardMaterial color="#f0c33a" roughness={0.5} />
      </mesh>
      {/* Environmental Storytelling: Framed 1988 Studio Portrait displayed once recovered */}
      {state.worldMemory.discoveredLoreIds.includes('lore_studio_photo_1988') && (
        <group position={[0.52, 1.44, 2.5]} rotation={[0, -0.22, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.28, 0.04]} />
            <meshStandardMaterial color="#5e3a1e" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.16, 0.22, 0.01]} />
            <meshStandardMaterial color="#e8dcc0" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* Kerosene Hurricane Emergency Lamp (glows warmly during Evening Power-Cut!) */}
      <group position={[0.85, 1.44, 2.52]}>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 0.08, 10]} />
          <meshStandardMaterial color="#8f2d22" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.08, 0.09, 0.22, 10]} />
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ff9929"
            emissiveIntensity={isPowerCut ? 2.6 : 0.1}
            transparent
            opacity={0.88}
          />
        </mesh>
        {isPowerCut && (
          <pointLight
            ref={lanternLightRef}
            position={[0, 0.22, 0.2]}
            color="#ff9d3b"
            intensity={3.2}
            distance={14}
            decay={1.6}
          />
        )}
      </group>

      {/* Hanging yellow banana bunch */}
      <group position={[2.3, 2.32, 2.45]}>
        {[-0.1, 0, 0.1].map((bx, i) => (
          <mesh key={i} position={[bx, -0.12 * i, 0]} rotation={[0.2, 0, 0.18 * (i - 1)]} castShadow>
            <capsuleGeometry args={[0.07, 0.24, 4, 8]} />
            <meshStandardMaterial color="#f2c938" roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Glass Snack Showcase with Golden Vada & Pazhampori (Image 1 style) */}
      <group position={[-2.1, 1.5, 2.52]}>
        <mesh>
          <boxGeometry args={[0.72, 0.44, 0.44]} />
          <meshStandardMaterial color="#d8eef5" transparent opacity={0.42} roughness={0.15} />
        </mesh>
        {[-0.18, 0, 0.18].map((vx, i) => (
          <mesh key={i} position={[vx, -0.08, 0]}>
            <torusGeometry args={[0.06, 0.025, 6, 12]} />
            <meshStandardMaterial color="#d98c2b" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Live Morning Rumor Chalkboard mounted on right tea-shop post */}
      <mesh position={[2.82, 1.78, 2.66]} castShadow>
        <boxGeometry args={[1.45, 1.08, 0.09]} />
        <meshStandardMaterial map={blackboardTex} roughness={0.85} />
      </mesh>

      {/* Chalk MENU board & Customer bench */}
      <SignBoard
        position={[-2.95, 1.95, 2.25]}
        rotationY={Math.PI * 0.22}
        width={1.15}
        height={0.82}
        title="MENU"
        subtitle="TEA ₹10 • VADA • BUN"
        bgColor="#222a27"
        borderColor="#d9ccb2"
        textColor="#f5f2e6"
      />
      <mesh position={[-1.55, 0.38, 3.8]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.12, 0.55]} />
        <meshStandardMaterial color="#6e4327" roughness={0.8} />
      </mesh>

      {/* Main Bilingual Signboard */}
      <SignBoard
        position={[0, 2.95, 3.05]}
        width={4.2}
        height={0.82}
        title="ചന്ദ്രേട്ടന്റെ ചായക്കട"
        subtitle={
          earnedEnding === 'village_legend'
            ? "CHANDRAN'S TEA SHOP • KAVALA LEGEND"
            : earnedEnding === 'forgotten'
              ? "CHANDRAN'S TEA SHOP • QUIET BENCH"
              : "CHANDRAN'S TEA SHOP"
        }
        bgColor="#2b4247"
        borderColor={earnedEnding === 'village_legend' ? '#ffd54f' : '#f5b942'}
      />
      {earnedEnding === 'village_legend' && (
        <group position={[0, 2.38, 3.08]}>
          {[-2.2, -1.1, 0, 1.1, 2.2].map((bx, i) => (
            <mesh key={`tea_legend_bulb_${i}`} position={[bx, 0, 0]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshStandardMaterial color="#ffe57f" emissive="#ffb300" emissiveIntensity={2.3} />
            </mesh>
          ))}
        </group>
      )}

      {/* Banana plant arcing over right corner (Image 3 touch) */}
      <BananaPlant position={[3.65, 0, 1.9]} scale={1.15} />
    </group>
  );
}

export function VayanashalaBuilding() {
  const { state } = useGameStore();
  const tileTex = useMemo(() => getTileRoofTexture(), []);
  const plasterTex = useMemo(() => getWeatheredPlasterTexture(), []);
  const earnedEnding = state.worldMemory.earnedEnding ?? null;
  const isReadingRoomRestored =
    state.worldMemory.endingUnlocked !== null && earnedEnding !== 'forgotten';
  const isHalfForgotten = earnedEnding === 'forgotten';
  const isArchiveUnlocked = state.worldMemory.readingRoomUnlocked;

  return (
    <group position={[VAYANASHALA_POS[0], VAYANASHALA_POS[1], VAYANASHALA_POS[2]]}>
      {/* Raised stone foundation plinth */}
      <mesh position={[0, 0.2, 0.35]} receiveShadow castShadow>
        <boxGeometry args={[10.4, 0.4, 7.6]} />
        <meshStandardMaterial color="#736c61" roughness={0.94} />
      </mesh>

      {/* Ground floor weathered plaster shopfronts */}
      <mesh position={[-0.35, 1.75, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 2.8, 5.4]} />
        <meshStandardMaterial map={plasterTex} roughness={0.9} />
      </mesh>

      {/* Upper story Vayanashala Reading Room */}
      <mesh position={[-0.35, 4.25, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 2.4, 5.4]} />
        <meshStandardMaterial map={plasterTex} roughness={0.9} />
      </mesh>

      {/* Upper story Vayanashala windows: abandoned/boarded pre-Chapter 6 vs warmly lit once restored */}
      {[-2.2, 1.4].map((wx, idx) => (
        <group key={`upper_win_${idx}`} position={[wx, 4.35, 2.42]}>
          {/* Window frame */}
          <mesh>
            <boxGeometry args={[1.38, 1.18, 0.08]} />
            <meshStandardMaterial color="#473020" roughness={0.85} />
          </mesh>
          {/* Window pane: dusty dark vs glowing golden archive lamps (muted in Forgotten ending) */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[1.18, 0.98, 0.06]} />
            <meshStandardMaterial
              color={isReadingRoomRestored ? '#ffd98e' : isHalfForgotten ? '#705e44' : '#1b1d20'}
              emissive={isReadingRoomRestored ? '#ffad3b' : isHalfForgotten ? '#694922' : '#000000'}
              emissiveIntensity={
                earnedEnding === 'village_legend' ? 2.0 : isReadingRoomRestored ? 1.5 : isHalfForgotten ? 0.3 : 0
              }
              roughness={0.5}
            />
          </mesh>
          {/* Crossed weathered boarding planks while shuttered (1 plank remains in Forgotten ending) */}
          {!isReadingRoomRestored && (
            <>
              <mesh position={[0, 0.14, 0.07]} rotation={[0, 0, 0.18]}>
                <boxGeometry args={[1.34, 0.14, 0.05]} />
                <meshStandardMaterial color={isArchiveUnlocked ? '#6e563f' : '#574331'} roughness={0.92} />
              </mesh>
              {!isHalfForgotten && (
                <mesh position={[0, -0.16, 0.07]} rotation={[0, 0, -0.14]}>
                  <boxGeometry args={[1.34, 0.14, 0.05]} />
                  <meshStandardMaterial color={isArchiveUnlocked ? '#6e563f' : '#574331'} roughness={0.92} />
                </mesh>
              )}
            </>
          )}
        </group>
      ))}
      {isReadingRoomRestored && (
        <pointLight
          position={[-0.4, 4.4, 3.2]}
          color={earnedEnding === 'truth' ? '#fff1cf' : '#ffbe55'}
          intensity={earnedEnding === 'village_legend' ? 2.9 : 2.1}
          distance={12}
          decay={1.7}
        />
      )}

      {/* Dark ground doorways */}
      {[-2.4, 0.4].map((dx, i) => (
        <mesh key={i} position={[dx, 1.45, 2.42]}>
          <boxGeometry args={[1.35, 2.15, 0.1]} />
          <meshStandardMaterial color="#231c18" roughness={0.9} />
        </mesh>
      ))}
      {/* Environmental Storytelling: 1998 Rusted Padlock & Sealed Notice pre-Chapter 3 vs Reopened Brass Nilavilakku */}
      {!isArchiveUnlocked && (
        <group position={[0.4, 1.38, 2.5]}>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.22, 0.08]} />
            <meshStandardMaterial color="#6e3a28" metalness={0.5} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <boxGeometry args={[0.46, 0.28, 0.03]} />
            <meshStandardMaterial color="#d9cfba" roughness={0.95} />
          </mesh>
        </group>
      )}
      {isReadingRoomRestored && (
        <group position={[-0.95, 0.42, 2.95]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.14, 0.56, 10]} />
            <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#fff3b0" emissive="#ff9f1c" emissiveIntensity={2.6} />
          </mesh>
        </group>
      )}

      {/* Lower projecting Mangalore-tile veranda awning + sagging cream canvas shades */}
      <mesh position={[0, 3.1, 3.15]} rotation={[0.32, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.4, 0.18, 2.4]} />
        <meshStandardMaterial map={tileTex} roughness={0.82} />
      </mesh>
      {[-2.8, 0.2, 3.1].map((cx, i) => (
        <mesh key={i} position={[cx, 2.48, 3.72]} rotation={[0.52, 0, 0]} castShadow>
          <boxGeometry args={[2.5, 0.05, 1.1]} />
          <meshStandardMaterial color="#d8ceb5" roughness={0.95} />
        </mesh>
      ))}

      {/* Ground veranda timber pillars */}
      {[-4.4, -1.6, 1.3, 4.1].map((px, i) => (
        <mesh key={i} position={[px, 1.65, 3.3]} castShadow>
          <boxGeometry args={[0.18, 2.55, 0.18]} />
          <meshStandardMaterial color="#4a3525" roughness={0.85} />
        </mesh>
      ))}

      {/* Upper wooden balcony floor & vertical timber balustrades */}
      <mesh position={[0, 3.35, 3.0]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 0.16, 1.55]} />
        <meshStandardMaterial color="#593f2c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.12, 3.68]} castShadow>
        <boxGeometry args={[10.0, 0.1, 0.12]} />
        <meshStandardMaterial color="#4a3525" roughness={0.85} />
      </mesh>
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} position={[-4.5 + i * 0.6, 3.75, 3.68]} castShadow>
          <boxGeometry args={[0.07, 0.72, 0.07]} />
          <meshStandardMaterial color="#593f2c" roughness={0.85} />
        </mesh>
      ))}

      {/* Exterior wooden staircase on the right side (Image 1 signature detail) */}
      <group position={[4.55, 0.4, 1.6]}>
        <mesh position={[0, 1.45, 0]} rotation={[0.68, 0, 0]} castShadow>
          <boxGeometry args={[1.05, 0.16, 4.2]} />
          <meshStandardMaterial color="#5c422e" roughness={0.85} />
        </mesh>
        <mesh position={[0.5, 2.05, 0]} rotation={[0.68, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.08, 4.2]} />
          <meshStandardMaterial color="#473222" roughness={0.85} />
        </mesh>
      </group>

      {/* Main pitched hip Mangalore-tile roof */}
      <mesh position={[0, 5.85, 1.1]} rotation={[0.36, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[11.2, 0.22, 4.8]} />
        <meshStandardMaterial map={tileTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, 5.85, -1.7]} rotation={[-0.36, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[11.2, 0.22, 4.8]} />
        <meshStandardMaterial map={tileTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, 6.72, -0.3]} castShadow>
        <boxGeometry args={[11.3, 0.24, 0.36]} />
        <meshStandardMaterial color="#6e2919" roughness={0.8} />
      </mesh>

      {/* Malayalam Vayanashala & Vintage Shop Signboards (Image 1) */}
      <SignBoard
        position={[0.4, 4.18, 3.78]}
        width={3.8}
        height={0.78}
        title="സ. നാരായണ വായനശാല"
        subtitle={
          earnedEnding === 'village_legend'
            ? 'VELLIMALA UNITED • VILLAGE LEGEND'
            : earnedEnding === 'truth'
              ? '1998 OPEN ARCHIVE • TRUTH IN DAYLIGHT'
              : earnedEnding === 'homecoming'
                ? 'THIRICHUVARAVU • OUR HOME ARCHIVE'
                : earnedEnding === 'forgotten'
                  ? 'QUIET MONSOON DOORS • UNFINISHED'
                  : 'VAYANASHALA READING ROOM'
        }
        bgColor="#a83324"
        borderColor="#f5e7c4"
      />
      <SignBoard
        position={[-3.3, 4.2, 3.78]}
        width={1.9}
        height={0.62}
        title="COCHIN"
        subtitle="SPICE • TEA"
        bgColor="#2a5739"
        borderColor="#e9dfc4"
      />
      <SignBoard
        position={[-1.4, 2.6, 3.4]}
        width={2.1}
        height={0.54}
        title="ഗ്രന്ഥശാല"
        subtitle="Daily Papers & Books"
        bgColor="#214d48"
        borderColor="#f2d68a"
      />
      <SignBoard
        position={[2.55, 2.6, 2.46]}
        width={2.05}
        height={0.56}
        title="ജയലക്ഷ്മി ടൈലേഴ്സ്"
        subtitle="TAILORING & PRESS"
        bgColor="#4a2c40"
        borderColor="#f5c96e"
      />
      {/* Vintage Kerala Football Poster mounted on Vayanashala pillar wall */}
      <SignBoard
        position={[0.4, 1.85, 2.46]}
        width={1.1}
        height={0.82}
        title="സെവൻസ് കപ്പ്"
        subtitle="KAVALA FC vs MARKET"
        bgColor="#1b4332"
        borderColor="#ffd24c"
      />

      {/* Ground veranda burlap grain sacks & red/green oil drums + reading bench */}
      <mesh position={[1.95, 0.65, 2.65]} castShadow>
        <boxGeometry args={[0.75, 0.5, 0.55]} />
        <meshStandardMaterial color="#9c8159" roughness={0.95} />
      </mesh>
      <mesh position={[2.65, 0.72, 2.75]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.72, 10]} />
        <meshStandardMaterial color="#a63626" roughness={0.65} />
      </mesh>
      <mesh position={[3.25, 0.72, 2.75]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.72, 10]} />
        <meshStandardMaterial color="#2f6642" roughness={0.65} />
      </mesh>
      <mesh position={[-2.9, 0.52, 4.15]} castShadow>
        <boxGeometry args={[2.0, 0.12, 0.48]} />
        <meshStandardMaterial color="#5e3e27" roughness={0.85} />
      </mesh>
      {/* Folded Morning Newspaper on Reading Bench */}
      <mesh position={[-2.4, 0.6, 4.15]} rotation={[0, -0.25, 0]} castShadow>
        <boxGeometry args={[0.36, 0.03, 0.26]} />
        <meshStandardMaterial color="#eae4d3" roughness={0.92} />
      </mesh>

      {/* Vayanashala Playable Carrom Board on veranda table */}
      <group position={[-2.9, 0.4, 3.28]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.22, 0.68, 10]} />
          <meshStandardMaterial color="#472d1b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[1.08, 0.08, 1.08]} />
          <meshStandardMaterial color="#1f2328" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.765, 0]}>
          <boxGeometry args={[0.92, 0.02, 0.92]} />
          <meshStandardMaterial color="#ebd7b2" roughness={0.4} />
        </mesh>
        {/* Center red Queen + ring */}
        <mesh position={[0, 0.785, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.02, 12]} />
          <meshStandardMaterial color="#d4352f" roughness={0.4} />
        </mesh>
        {(
          [
            [-0.08, 0],
            [0.08, 0],
            [0, -0.08],
            [0, 0.08],
          ] as const
        ).map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 0.785, cz]}>
            <cylinderGeometry args={[0.038, 0.038, 0.02, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#f7ecd3' : '#262930'}
              roughness={0.45}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function BusStopShelter() {
  return (
    <group position={[BUS_STOP_POS[0], BUS_STOP_POS[1], BUS_STOP_POS[2]]}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[5.2, 0.16, 2.5]} />
        <meshStandardMaterial color="#969994" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.2, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 2.2, 0.18]} />
        <meshStandardMaterial color="#d8dcdf" roughness={0.82} />
      </mesh>
      {[-2.2, 2.2].map((px, i) => (
        <mesh key={i} position={[px, 1.25, 0.95]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.4, 8]} />
          <meshStandardMaterial color="#2a5680" roughness={0.5} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.48, 0]} rotation={[0.12, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.12, 2.8]} />
        <meshStandardMaterial color="#2a5680" roughness={0.6} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.45, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.12, 0.6]} />
        <meshStandardMaterial color="#d14c38" roughness={0.7} />
      </mesh>
      <SignBoard
        position={[0, 2.75, 1.28]}
        width={3.1}
        height={0.7}
        title="കെ.എസ്.ആർ.ടി.സി സ്റ്റോപ്പ്"
        subtitle="KSRTC BUS STOP"
        bgColor="#8f1e18"
        borderColor="#ffd24c"
      />
    </group>
  );
}

interface KeralaHouseProps {
  readonly position: Vec3Tuple;
  readonly rotationY?: number;
  readonly wallColor: string;
  readonly trimColor?: string;
  readonly signTitle?: string;
  readonly signSubtitle?: string;
  readonly withLateriteWall?: boolean;
  readonly isPlayerHome?: boolean;
}

export function KeralaHouse({
  position,
  rotationY = 0,
  wallColor,
  trimColor = '#6b3f26',
  signTitle,
  signSubtitle,
  withLateriteWall = false,
  isPlayerHome = false,
}: KeralaHouseProps) {
  const tileTex = useMemo(() => getTileRoofTexture(), []);
  const lateriteTex = useMemo(() => getLateriteWallTexture(), []);
  const { state } = useGameStore();
  const equipped = state.equippedDecorIds;
  const isEvening = state.timeOfDay === 'evening' || state.timeOfDay === 'night';

  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[8.2, 0.36, 6.8]} />
        <meshStandardMaterial color="#87786a" roughness={0.92} />
      </mesh>

      <mesh position={[0, 1.7, 0.4]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 2.7, 5.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      <mesh position={[-2.9, 1.45, -2.75]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.5, 10]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
      <mesh position={[2.9, 1.45, -2.75]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.5, 10]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>

      <mesh position={[0, 1.4, -2.21]} castShadow>
        <boxGeometry args={[1.1, 2.1, 0.12]} />
        <meshStandardMaterial color="#58301a" roughness={0.72} />
      </mesh>

      {[-2.1, 2.1].map((wx, i) => (
        <mesh key={i} position={[wx, 1.7, -2.21]} castShadow>
          <boxGeometry args={[1.05, 0.95, 0.12]} />
          <meshStandardMaterial color="#3c5a66" roughness={0.68} />
        </mesh>
      ))}

      {/* Mangalore clay-tile pitched roof */}
      <mesh position={[0, 3.62, 1.15]} rotation={[0.42, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 0.24, 4.35]} />
        <meshStandardMaterial map={tileTex} roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.55, -1.55]} rotation={[-0.42, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 0.24, 4.55]} />
        <meshStandardMaterial map={tileTex} roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.46, -0.15]} castShadow>
        <boxGeometry args={[8.75, 0.24, 0.35]} />
        <meshStandardMaterial color="#7b2b18" roughness={0.76} />
      </mesh>

      {signTitle && (
        <SignBoard
          position={[0, 2.75, -2.35]}
          rotationY={Math.PI}
          width={2.7}
          height={0.62}
          title={signTitle}
          subtitle={signSubtitle}
          bgColor="#2a1d14"
          borderColor="#f5b942"
        />
      )}

      {withLateriteWall && (
        <group>
          <mesh position={[-3.75, 0.65, -5.2]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 1.3, 0.36]} />
            <meshStandardMaterial map={lateriteTex} roughness={0.94} />
          </mesh>
          <mesh position={[3.75, 0.65, -5.2]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 1.3, 0.36]} />
            <meshStandardMaterial map={lateriteTex} roughness={0.94} />
          </mesh>
          <mesh position={[-2.15, 0.9, -5.2]} castShadow>
            <boxGeometry args={[0.44, 1.8, 0.48]} />
            <meshStandardMaterial map={lateriteTex} roughness={0.92} />
          </mesh>
          <mesh position={[2.15, 0.9, -5.2]} castShadow>
            <boxGeometry args={[0.44, 1.8, 0.48]} />
            <meshStandardMaterial map={lateriteTex} roughness={0.92} />
          </mesh>
        </group>
      )}

      {/* Player Tharavadu 3D Porch Decorations */}
      {isPlayerHome && equipped.includes('decor_nilavilakku') && (
        <group position={[-1.65, 0.36, -2.55]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.14, 0.84, 10]} />
            <meshStandardMaterial color="#d4a024" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.88, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial
              color="#ffd27d"
              emissive="#ff9929"
              emissiveIntensity={isEvening ? 2.4 : 0.4}
            />
          </mesh>
        </group>
      )}
      {isPlayerHome && equipped.includes('decor_pookkalam') && (
        <group position={[0, 0.37, -2.75]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.68, 20]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.42, 18]} />
            <meshStandardMaterial color="#e11d48" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.18, 14]} />
            <meshStandardMaterial color="#fef08a" roughness={0.9} />
          </mesh>
        </group>
      )}
      {isPlayerHome && equipped.includes('decor_toranam') && (
        <group position={[0, 2.38, -2.26]}>
          {[-0.45, -0.22, 0, 0.22, 0.45].map((lx, idx) => (
            <mesh key={idx} position={[lx, idx % 2 === 0 ? 0 : -0.05, 0]}>
              <coneGeometry args={[0.08, 0.22, 6]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#2e8b46' : '#f59e0b'} roughness={0.7} />
            </mesh>
          ))}
        </group>
      )}
      {isPlayerHome && equipped.includes('decor_wall_art') && (
        <group position={[1.15, 1.72, -2.24]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.68, 0.06]} />
            <meshStandardMaterial color="#5c3118" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[0.42, 0.52, 0.02]} />
            <meshStandardMaterial color="#2f9e53" roughness={0.55} />
          </mesh>
        </group>
      )}
      {isPlayerHome && equipped.includes('decor_teak_swing') && (
        <group position={[1.85, 0.72, -2.62]}>
          <mesh castShadow>
            <boxGeometry args={[1.05, 0.1, 0.48]} />
            <meshStandardMaterial color="#753d1f" roughness={0.68} />
          </mesh>
          <mesh position={[-0.48, 0.85, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.7, 6]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0.48, 0.85, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.7, 6]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Clothes drying line neatly beside residential side yard */}
      <group position={[4.55, 0, -0.6]}>
        {[-1.1, 1.1].map((lz, idx) => (
          <mesh key={idx} position={[0, 1.05, lz]} castShadow>
            <cylinderGeometry args={[0.04, 0.045, 2.1, 6]} />
            <meshStandardMaterial color="#5c3d24" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 1.95, 0]}>
          <boxGeometry args={[0.03, 0.03, 2.2]} />
          <meshStandardMaterial color="#d8d4c8" roughness={0.9} />
        </mesh>
        {[
          { z: -0.55, color: '#2b6cb0', w: 0.45, h: 0.68 },
          { z: 0.05, color: '#e53e3e', w: 0.4, h: 0.52 },
          { z: 0.62, color: '#f6f3e8', w: 0.48, h: 0.72 },
        ].map((cloth, ci) => (
          <mesh key={ci} position={[0, 1.95 - cloth.h * 0.5, cloth.z]} castShadow>
            <boxGeometry args={[0.05, cloth.h, cloth.w]} />
            <meshStandardMaterial color={cloth.color} roughness={0.92} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
