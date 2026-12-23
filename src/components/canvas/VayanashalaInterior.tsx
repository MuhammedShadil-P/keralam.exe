import { DoubleSide } from 'three';
import { WORLD_COLLECTIBLES } from '../../data/rumors';
import { ARCHIVE_EXIT_POS, ARCHIVE_INTERIOR_Y, ARCHIVE_TABLE_POS, STORY_LORE_ITEMS } from '../../data/story';
import { KAVALA_TITLES } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';
import { SignBoard } from './SignBoard';

export function VayanashalaInterior() {
  const { state } = useGameStore();
  if (!state.isInsideArchive) return null;

  const ending = state.worldMemory.endingUnlocked;
  const earnedEnding = state.worldMemory.earnedEnding ?? null;
  const purposeHeadline =
    earnedEnding === 'village_legend'
      ? 'VELLIMALA LEGEND ARCHIVE'
      : earnedEnding === 'truth'
        ? '1998 TRUTH IN DAYLIGHT'
        : earnedEnding === 'forgotten'
          ? 'HALF-OPENED MONSOON ARCHIVE'
          : ending === 'heritage_library'
            ? 'VELLIMALA HERITAGE LIBRARY'
            : ending === 'youth_cultural_hub'
              ? 'KAVALA CULTURAL & CARROM HUB'
              : ending === 'quiet_archive'
                ? 'QUIET MONSOON READING SANCTUARY'
                : ending === 'village_tea_cooperative'
                  ? "CHAYA CO-OP & PEOPLE'S HALL"
                  : '1998 ARCHIVE READING ROOM';

  return (
    <group position={[0, ARCHIVE_INTERIOR_Y, 0]}>
      {/* Warm indoor lighting reflecting earned ending mood */}
      <ambientLight intensity={earnedEnding === 'forgotten' ? 0.52 : 0.75} color="#fff1d6" />
      <pointLight
        position={[0, 3.2, -0.5]}
        color={earnedEnding === 'truth' ? '#fff3dc' : '#ffbe6b'}
        intensity={earnedEnding === 'village_legend' ? 9.5 : earnedEnding === 'forgotten' ? 4.4 : 7.5}
        distance={16}
      />
      <pointLight position={[0, 2.6, 2.2]} color="#ffd599" intensity={4.0} distance={12} />

      {/* Polished Kerala teak plank floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[11.6, 0.1, 9.2]} />
        <meshStandardMaterial color="#593a24" roughness={0.78} />
      </mesh>
      {/* Woven coir floor runner down aisle */}
      <mesh position={[0, 0.012, 0.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.4, 5.2]} />
        <meshStandardMaterial color="#b5834d" roughness={0.95} />
      </mesh>

      {/* Cream limewashed walls (North back, West, East, South doorway wall) */}
      <mesh position={[0, 2.1, -4.45]} receiveShadow>
        <boxGeometry args={[11.6, 4.2, 0.25]} />
        <meshStandardMaterial color="#efe3c8" roughness={0.9} />
      </mesh>
      <mesh position={[-5.7, 2.1, 0]} receiveShadow>
        <boxGeometry args={[0.25, 4.2, 9.2]} />
        <meshStandardMaterial color="#eadbc0" roughness={0.9} />
      </mesh>
      <mesh position={[5.7, 2.1, 0]} receiveShadow>
        <boxGeometry args={[0.25, 4.2, 9.2]} />
        <meshStandardMaterial color="#eadbc0" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.1, 4.45]} receiveShadow>
        <boxGeometry args={[11.6, 4.2, 0.25]} />
        <meshStandardMaterial color="#e5d4b5" roughness={0.9} />
      </mesh>
      {/* Timber Ceiling */}
      <mesh position={[0, 4.25, 0]}>
        <boxGeometry args={[11.8, 0.2, 9.4]} />
        <meshStandardMaterial color="#3d2719" roughness={0.85} />
      </mesh>

      {/* Dedication / Purpose Banner above Back Bookshelf */}
      <SignBoard
        position={[0, 3.35, -4.25]}
        width={4.6}
        height={0.78}
        title={purposeHeadline}
        subtitle={`Archive Records ${state.worldMemory.discoveredLoreIds.length}/4 • Collectibles ${state.collectedItemIds.length}/6`}
        bgColor="#2a1e16"
        borderColor="#f5b942"
      />

      {/* Back Teak Bookshelf + Displayed Collectibles & Trophies */}
      <group position={[0, 0, -3.7]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 2.7, 0.55]} />
          <meshStandardMaterial color="#4a2e1d" roughness={0.82} />
        </mesh>
        {[0.55, 1.25, 1.95].map((sy, idx) => (
          <mesh key={idx} position={[0, sy, 0.28]}>
            <boxGeometry args={[6.4, 0.08, 0.24]} />
            <meshStandardMaterial color="#6e462b" roughness={0.78} />
          </mesh>
        ))}

        {/* Physical Collectible Trophy Models on Middle Shelf */}
        {WORLD_COLLECTIBLES.map((item, idx) => {
          const collected = state.collectedItemIds.includes(item.id);
          return (
            <mesh key={item.id} position={[-2.5 + idx * 1.0, 1.44, 0.34]} castShadow>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color={collected ? '#f5b942' : '#4a4e4a'}
                emissive={collected ? '#d97706' : '#000000'}
                emissiveIntensity={collected ? 0.55 : 0}
                metalness={collected ? 0.8 : 0.1}
                roughness={collected ? 0.25 : 0.9}
              />
            </mesh>
          );
        })}

        {/* Unlocked Kavala Title Brass Plaques on Top Shelf */}
        {KAVALA_TITLES.map((titleDef, idx) => {
          const unlocked = state.unlockedTitleIds.includes(titleDef.id);
          return (
            <mesh key={titleDef.id} position={[-2.5 + idx * 1.0, 2.15, 0.34]} castShadow>
              <boxGeometry args={[0.42, 0.28, 0.06]} />
              <meshStandardMaterial
                color={unlocked ? '#ffd56b' : '#3a3530'}
                metalness={unlocked ? 0.75 : 0.1}
                roughness={0.35}
              />
            </mesh>
          );
        })}
      </group>

      {/* Left Wall Lore Gallery — Recovered Photos, Letters, Newspaper & Ledger */}
      <group position={[-5.45, 1.75, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        {STORY_LORE_ITEMS.map((lore, idx) => {
          const found = state.worldMemory.discoveredLoreIds.includes(lore.id);
          return (
            <group key={lore.id} position={[-2.4 + idx * 1.6, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[1.05, 0.82, 0.08]} />
                <meshStandardMaterial color={found ? '#5c381f' : '#2f2b27'} roughness={0.8} />
              </mesh>
              <mesh position={[0, 0, 0.05]}>
                <boxGeometry args={[0.85, 0.62, 0.02]} />
                <meshStandardMaterial
                  color={found ? '#f3e5c0' : '#45403b'}
                  emissive={found ? '#f59e0b' : '#000'}
                  emissiveIntensity={found ? 0.2 : 0}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Central Reading Table + Register Ledger + Brass Oil Lamp */}
      <group position={[ARCHIVE_TABLE_POS[0], 0, ARCHIVE_TABLE_POS[2]]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.9, 1.4]} />
          <meshStandardMaterial color="#613b22" roughness={0.78} />
        </mesh>
        {/* 1998 Brass-Clasped Register */}
        <mesh position={[0, 0.94, 0.1]} castShadow>
          <boxGeometry args={[0.62, 0.08, 0.44]} />
          <meshStandardMaterial color="#8c2d19" roughness={0.7} />
        </mesh>
        {/* Brass Desk Lamp */}
        <mesh position={[0.9, 1.15, -0.25]} castShadow>
          <cylinderGeometry args={[0.06, 0.14, 0.48, 10]} />
          <meshStandardMaterial color="#d4a024" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.02, 0.95]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.72, 24]} />
          <meshStandardMaterial
            color="#f5c642"
            emissive="#f59e0b"
            emissiveIntensity={0.85}
            side={DoubleSide}
          />
        </mesh>
      </group>

      {/* South Exit Door back down to Vayanashala Steps */}
      <group position={[ARCHIVE_EXIT_POS[0], 0, ARCHIVE_EXIT_POS[2] + 0.9]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.55, 2.5, 0.14]} />
          <meshStandardMaterial color="#4a2a18" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.025, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.65, 0.85, 24]} />
          <meshStandardMaterial
            color="#7ee8a6"
            emissive="#48c774"
            emissiveIntensity={0.95}
            side={DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}
