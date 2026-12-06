import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BUS_STOP_POS,
  COCONUT_TREES,
  MENON_HOUSE_POS,
  NORTH_HOUSE_POS,
  TEA_SHOP_POS,
  VILLAGE_HALF_SIZE,
  WEST_HOUSE_POS,
  type CoconutTreeData,
} from '../../data/worldData';
import type { Vec3Tuple } from '../../types/game';
import { SignBoard } from './SignBoard';

function CoconutTree({ tree }: { readonly tree: CoconutTreeData }) {
  const crownRef = useRef<THREE.Group>(null);
  const phase = useMemo(() => tree.rotationY * 1.7, [tree.rotationY]);

  useFrame(({ clock }) => {
    if (!crownRef.current) return;
    const t = clock.getElapsedTime();
    crownRef.current.rotation.z = Math.sin(t * 1.15 + phase) * 0.045;
    crownRef.current.rotation.x = Math.cos(t * 0.9 + phase) * 0.035;
  });

  const segments = 5;
  const segHeight = tree.height / segments;

  return (
    <group position={[tree.position[0], tree.position[1], tree.position[2]]}>
      {Array.from({ length: segments }).map((_, i) => {
        const frac = (i + 0.5) / segments;
        const offsetX = tree.leanX * frac * frac * 2.1;
        const offsetZ = tree.leanZ * frac * frac * 2.1;
        const topRadius = 0.23 - i * 0.025;
        const bottomRadius = 0.27 - i * 0.025;
        return (
          <mesh
            key={i}
            position={[offsetX, i * segHeight + segHeight * 0.5, offsetZ]}
            rotation={[tree.leanZ * frac * 0.3, 0, -tree.leanX * frac * 0.3]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[topRadius, bottomRadius, segHeight + 0.12, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#7b5a3c' : '#6c4e34'} roughness={0.92} />
          </mesh>
        );
      })}

      <group
        ref={crownRef}
        position={[tree.leanX * 2.1, tree.height, tree.leanZ * 2.1]}
        rotation={[0, tree.rotationY, 0]}
      >
        {/* Coconut cluster */}
        {[
          [0.24, -0.2, 0.16],
          [-0.22, -0.22, 0.14],
          [0.05, -0.25, -0.24],
        ].map((cPos, idx) => (
          <mesh key={idx} position={[cPos[0]!, cPos[1]!, cPos[2]!]} castShadow>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial color="#587b2d" roughness={0.75} />
          </mesh>
        ))}

        {/* Radiating palm fronds */}
        {Array.from({ length: 7 }).map((_, i) => {
          const angle = (i / 7) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[1.15, 0.15, 0]} rotation={[0, 0, -0.28]} castShadow>
                <boxGeometry args={[2.3, 0.07, 0.55]} />
                <meshStandardMaterial color="#3c7c32" roughness={0.8} />
              </mesh>
              <mesh position={[2.35, -0.32, 0]} rotation={[0, 0, -0.68]} castShadow>
                <boxGeometry args={[1.15, 0.06, 0.42]} />
                <meshStandardMaterial color="#488f39" roughness={0.8} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

interface KeralaHouseProps {
  readonly position: Vec3Tuple;
  readonly rotationY?: number;
  readonly wallColor: string;
  readonly trimColor?: string;
  readonly roofColor?: string;
  readonly signTitle?: string;
  readonly withCompoundWall?: boolean;
}

function KeralaHouse({
  position,
  rotationY = 0,
  wallColor,
  trimColor = '#7d4a2d',
  roofColor = '#b4432a',
  signTitle,
  withCompoundWall = false,
}: KeralaHouseProps) {
  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Raised plinth */}
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[8.2, 0.36, 6.8]} />
        <meshStandardMaterial color="#8f7c6b" roughness={0.92} />
      </mesh>

      {/* Main house walls */}
      <mesh position={[0, 1.7, 0.4]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 2.7, 5.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>

      {/* Front Verandah overhang & pillars */}
      <mesh position={[-2.9, 1.45, -2.75]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.5, 10]} />
        <meshStandardMaterial color={trimColor} roughness={0.75} />
      </mesh>
      <mesh position={[2.9, 1.45, -2.75]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.5, 10]} />
        <meshStandardMaterial color={trimColor} roughness={0.75} />
      </mesh>

      {/* Front wooden door */}
      <mesh position={[0, 1.4, -2.21]} castShadow>
        <boxGeometry args={[1.1, 2.1, 0.12]} />
        <meshStandardMaterial color="#58301a" roughness={0.7} />
      </mesh>

      {/* Front shuttered windows */}
      {[-2.1, 2.1].map((wx, i) => (
        <mesh key={i} position={[wx, 1.7, -2.21]} castShadow>
          <boxGeometry args={[1.05, 0.95, 0.12]} />
          <meshStandardMaterial color="#3c5a66" roughness={0.65} />
        </mesh>
      ))}

      {/* Mangalore-tile pitched roof (two sloped halves + ridge) */}
      <mesh position={[0, 3.62, 1.15]} rotation={[0.42, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 0.24, 4.35]} />
        <meshStandardMaterial color={roofColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.55, -1.55]} rotation={[-0.42, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 0.24, 4.55]} />
        <meshStandardMaterial color={roofColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 4.46, -0.15]} castShadow>
        <boxGeometry args={[8.75, 0.24, 0.35]} />
        <meshStandardMaterial color="#8c2d19" roughness={0.75} />
      </mesh>

      {signTitle && (
        <SignBoard
          position={[0, 2.75, -2.35]}
          rotationY={Math.PI}
          width={2.5}
          height={0.58}
          title={signTitle}
          bgColor="#2a1d14"
          borderColor="#f5b942"
        />
      )}

      {withCompoundWall && (
        <group>
          {/* Front compound wall segments leaving center gate open */}
          <mesh position={[-3.75, 0.65, -5.2]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 1.3, 0.35]} />
            <meshStandardMaterial color="#d8cab4" roughness={0.9} />
          </mesh>
          <mesh position={[3.75, 0.65, -5.2]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 1.3, 0.35]} />
            <meshStandardMaterial color="#d8cab4" roughness={0.9} />
          </mesh>
          {/* Gate pillars */}
          <mesh position={[-2.15, 0.9, -5.2]} castShadow>
            <boxGeometry args={[0.42, 1.8, 0.48]} />
            <meshStandardMaterial color="#b4432a" roughness={0.85} />
          </mesh>
          <mesh position={[2.15, 0.9, -5.2]} castShadow>
            <boxGeometry args={[0.42, 1.8, 0.48]} />
            <meshStandardMaterial color="#b4432a" roughness={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function TeaShop() {
  return (
    <group position={[TEA_SHOP_POS[0], TEA_SHOP_POS[1], TEA_SHOP_POS[2]]}>
      {/* Floor plinth */}
      <mesh position={[0, 0.12, 0.2]} receiveShadow>
        <boxGeometry args={[6.8, 0.24, 5.6]} />
        <meshStandardMaterial color="#837668" roughness={0.92} />
      </mesh>

      {/* Main shop body (blue-cream Kerala Chaya Kada palette) */}
      <mesh position={[0, 1.55, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 2.7, 3.6]} />
        <meshStandardMaterial color="#cde2df" roughness={0.82} />
      </mesh>
      {/* Lower red oxide wainscot band */}
      <mesh position={[0, 0.58, -0.5]} receiveShadow>
        <boxGeometry args={[6.24, 0.88, 3.64]} />
        <meshStandardMaterial color="#9f3f2c" roughness={0.85} />
      </mesh>

      {/* Sloped tin/tiled roof */}
      <mesh position={[0, 3.25, 0.35]} rotation={[0.22, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.2, 5.8]} />
        <meshStandardMaterial color="#a8412a" roughness={0.75} />
      </mesh>

      {/* Front wooden counter (sits at world z ~ -7.5) */}
      <mesh position={[0, 0.52, 2.55]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.92, 0.72]} />
        <meshStandardMaterial color="#6e4226" roughness={0.78} />
      </mesh>
      {/* Counter top plank */}
      <mesh position={[0, 0.98, 2.55]} castShadow receiveShadow>
        <boxGeometry args={[5.55, 0.1, 0.85]} />
        <meshStandardMaterial color="#965e35" roughness={0.68} />
      </mesh>

      {/* Brass tea samovar & glass jar on counter */}
      <mesh position={[-1.4, 1.32, 2.5]} castShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.58, 14]} />
        <meshStandardMaterial color="#d8a23e" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[-0.7, 1.24, 2.52]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.42, 12]} />
        <meshStandardMaterial color="#e7f4f8" transparent opacity={0.75} roughness={0.15} />
      </mesh>

      {/* Hanging yellow banana bunch */}
      <group position={[2.25, 2.25, 2.45]}>
        {[-0.1, 0, 0.1].map((bx, i) => (
          <mesh key={i} position={[bx, -0.12 * i, 0]} rotation={[0.2, 0, 0.18 * (i - 1)]} castShadow>
            <capsuleGeometry args={[0.07, 0.24, 4, 8]} />
            <meshStandardMaterial color="#f2c938" roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Customer bench in front left */}
      <mesh position={[-1.6, 0.28, 3.65]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.12, 0.52]} />
        <meshStandardMaterial color="#7a4c2a" roughness={0.8} />
      </mesh>

      <SignBoard
        position={[0, 2.75, 2.85]}
        width={3.6}
        height={0.76}
        title="CHAYA KADA"
        subtitle="Hot Tea • Pazhampori • Gossip"
        bgColor="#183526"
        borderColor="#f5b942"
      />
    </group>
  );
}

function BusStop() {
  return (
    <group position={[BUS_STOP_POS[0], BUS_STOP_POS[1], BUS_STOP_POS[2]]}>
      {/* Concrete platform */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[5.2, 0.16, 2.5]} />
        <meshStandardMaterial color="#969994" roughness={0.9} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 1.2, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 2.2, 0.18]} />
        <meshStandardMaterial color="#d8dcdf" roughness={0.82} />
      </mesh>
      {/* Steel shelter pillars */}
      {[-2.2, 2.2].map((px, i) => (
        <mesh key={i} position={[px, 1.25, 0.95]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.4, 8]} />
          <meshStandardMaterial color="#2a5680" roughness={0.5} metalness={0.35} />
        </mesh>
      ))}
      {/* Corrugated roof */}
      <mesh position={[0, 2.48, 0]} rotation={[0.12, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.12, 2.8]} />
        <meshStandardMaterial color="#2a5680" roughness={0.6} metalness={0.25} />
      </mesh>
      {/* Waiting bench */}
      <mesh position={[0, 0.45, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.12, 0.6]} />
        <meshStandardMaterial color="#d14c38" roughness={0.7} />
      </mesh>
      <SignBoard
        position={[0, 2.75, 1.28]}
        width={2.9}
        height={0.66}
        title="KSRTC BUS STOP"
        subtitle="Arrives When Fate Allows"
        bgColor="#8f1e18"
        borderColor="#ffd24c"
      />
    </group>
  );
}

function JunctionMilestone() {
  return (
    <group position={[-4.5, 0, 4.5]}>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.11, 2.3, 8]} />
        <meshStandardMaterial color="#3c443e" roughness={0.7} />
      </mesh>
      <SignBoard
        position={[0, 2.05, 0]}
        rotationY={Math.PI * 0.25}
        width={2.15}
        height={0.56}
        title="CHAYA KADA ↗"
        subtitle="MENON HOUSE ↘"
        bgColor="#163b2a"
        borderColor="#f5f1e1"
      />
    </group>
  );
}

export function VillageWorld() {
  const halfGround = VILLAGE_HALF_SIZE + 25;

  return (
    <group>
      {/* Lush tropical grass terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[halfGround * 2, halfGround * 2]} />
        <meshStandardMaterial color="#4f7e3a" roughness={0.96} />
      </mesh>

      {/* Laterite Roads (East-West & North-South + Junction Plaza) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[VILLAGE_HALF_SIZE * 2, 5.8]} />
        <meshStandardMaterial color="#a64b2c" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]} receiveShadow>
        <planeGeometry args={[5.8, VILLAGE_HALF_SIZE * 2]} />
        <meshStandardMaterial color="#a64b2c" roughness={0.95} />
      </mesh>
      {/* Junction central plaza */}
      <mesh position={[0, 0.018, 0]} receiveShadow>
        <cylinderGeometry args={[5.6, 5.8, 0.02, 24]} />
        <meshStandardMaterial color="#b25736" roughness={0.95} />
      </mesh>

      {/* Village Perimeter Red-Earth / Shrub Marker Strip */}
      {[
        [0, -VILLAGE_HALF_SIZE - 0.6, VILLAGE_HALF_SIZE * 2 + 2, 1.2],
        [0, VILLAGE_HALF_SIZE + 0.6, VILLAGE_HALF_SIZE * 2 + 2, 1.2],
        [-VILLAGE_HALF_SIZE - 0.6, 0, 1.2, VILLAGE_HALF_SIZE * 2 + 2],
        [VILLAGE_HALF_SIZE + 0.6, 0, 1.2, VILLAGE_HALF_SIZE * 2 + 2],
      ].map((seg, i) => (
        <mesh key={i} position={[seg[0]!, 0.35, seg[1]!]} receiveShadow castShadow>
          <boxGeometry args={[seg[2]!, 0.7, seg[3]!]} />
          <meshStandardMaterial color="#355b26" roughness={0.95} />
        </mesh>
      ))}

      {/* Core Village Landmarks */}
      <TeaShop />
      <BusStop />
      <JunctionMilestone />

      {/* Tiled-Roof Houses */}
      <KeralaHouse
        position={MENON_HOUSE_POS}
        wallColor="#f2e6cf"
        roofColor="#b84227"
        signTitle="MENON HOUSE"
        withCompoundWall
      />
      <KeralaHouse
        position={WEST_HOUSE_POS}
        wallColor="#e9d3aa"
        roofColor="#a33c25"
        signTitle="KUTTAN THARAVADU"
      />
      <KeralaHouse
        position={NORTH_HOUSE_POS}
        rotationY={-Math.PI / 2}
        wallColor="#dde8df"
        roofColor="#9c3823"
        signTitle="PANCHAYAT HALL"
      />

      {/* Coconut Trees */}
      {COCONUT_TREES.map((tree) => (
        <CoconutTree key={tree.id} tree={tree} />
      ))}
    </group>
  );
}
