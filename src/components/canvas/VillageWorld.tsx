import { useMemo } from 'react';
import {
  CANAL_X,
  COCONUT_TREES,
  LAKSHMI_HOUSE_POS,
  MENON_HOUSE_POS,
  SLIPPERY_MOSS_ZONES,
  VARGHESE_HOUSE_POS,
  VILLAGE_HALF_SIZE,
  WEST_HOUSE_POS,
} from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { getRoadTexture } from '../../systems/textures';
import { BananaPlant, CoconutTree, TropicalShrub } from './landmarks/Foliage';
import {
  BusStopShelter,
  ChandranTeaShop,
  KeralaHouse,
  VayanashalaBuilding,
} from './landmarks/KeralaBuildings';
import {
  CanalAndBridges,
  FestivalGround,
  FootballGround,
  KavalaJunctionProps,
  SmallMarket,
} from './landmarks/TownDistricts';

export function VillageWorld() {
  const { state } = useGameStore();
  const isWet = state.weather !== 'clear';
  const roadTex = useMemo(() => getRoadTexture(isWet), [isWet]);
  const roadRoughness = state.weather === 'heavy_rain' ? 0.18 : isWet ? 0.36 : 0.92;
  const roadMetalness = state.weather === 'heavy_rain' ? 0.32 : isWet ? 0.18 : 0.0;

  const halfGround = VILLAGE_HALF_SIZE + 30;

  return (
    <group>
      {/* Lush tropical Kerala grass base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[halfGround * 2, halfGround * 2]} />
        <meshStandardMaterial color={isWet ? '#3d692c' : '#4e7d39'} roughness={0.96} />
      </mesh>

      {/* Main East-West Road (Kavala <-> Canal <-> Market) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[VILLAGE_HALF_SIZE * 2, 5.4]} />
        <meshStandardMaterial
          map={roadTex}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* Main North-South Road (Vayanashala/Festival <-> Kavala <-> Residential) */}
      <mesh
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        position={[0, 0.013, 0]}
        receiveShadow
      >
        <planeGeometry args={[VILLAGE_HALF_SIZE * 2, 5.4]} />
        <meshStandardMaterial
          map={roadTex}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* North Cultural Lane (z = -24, linking Vayanashala & Festival Ground) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, -24]} receiveShadow>
        <planeGeometry args={[54, 4.4]} />
        <meshStandardMaterial
          map={roadTex}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* East Market & Football Loop Lane (x = 23, z = -26..+26) */}
      <mesh
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        position={[23, 0.011, 0]}
        receiveShadow
      >
        <planeGeometry args={[52, 4.4]} />
        <meshStandardMaterial
          map={roadTex}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* South Residential & Bridge Lane (z = +22, linking Houses, South Bridge & Football Ground) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.011, 22]} receiveShadow>
        <planeGeometry args={[72, 4.4]} />
        <meshStandardMaterial
          map={roadTex}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* West Riverside Bank Path (x = -43.5, z = -42..+42) */}
      <mesh
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        position={[CANAL_X - 9.5, 0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[84, 4.2]} />
        <meshStandardMaterial
          map={roadTex}
          roughness={roadRoughness}
          metalness={roadMetalness}
        />
      </mesh>

      {/* Town Perimeter Foliage Border */}
      {[
        [0, -VILLAGE_HALF_SIZE - 0.8, VILLAGE_HALF_SIZE * 2 + 2, 1.6],
        [0, VILLAGE_HALF_SIZE + 0.8, VILLAGE_HALF_SIZE * 2 + 2, 1.6],
        [-VILLAGE_HALF_SIZE - 0.8, 0, 1.6, VILLAGE_HALF_SIZE * 2 + 2],
        [VILLAGE_HALF_SIZE + 0.8, 0, 1.6, VILLAGE_HALF_SIZE * 2 + 2],
      ].map((seg, i) => (
        <mesh key={i} position={[seg[0]!, 0.4, seg[1]!]} receiveShadow castShadow>
          <boxGeometry args={[seg[2]!, 0.8, seg[3]!]} />
          <meshStandardMaterial color="#315422" roughness={0.96} />
        </mesh>
      ))}

      {/* 1. Kavala Junction */}
      <KavalaJunctionProps />

      {/* Glossy Rainwater Puddle Reflections along Kavala Junction & Market during wet weather */}
      {isWet && (
        <group>
          {[
            [-6.4, 1.4, 1.35],
            [5.8, -1.6, 1.55],
            [-15.2, -0.9, 1.25],
            [14.4, 1.1, 1.45],
            [0.8, 7.6, 1.2],
          ].map(([px, pz, rad], idx) => (
            <mesh
              key={`puddle_refl_${idx}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[px!, 0.017, pz!]}
              receiveShadow
            >
              <circleGeometry args={[rad!, 18]} />
              <meshStandardMaterial
                color="#3b5362"
                roughness={0.04}
                metalness={0.52}
                transparent
                opacity={state.weather === 'heavy_rain' ? 0.78 : 0.56}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Roadside Laterite Rainwater Drains (ഓട) along East-West Kavala Spine */}
      {[
        [-14.5, -2.95],
        [-14.5, 2.95],
        [12.5, -2.95],
        [12.5, 2.95],
      ].map(([dx, dz], idx) => (
        <group key={`drain_${idx}`} position={[dx!, 0.014, dz!]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[14.0, 0.42]} />
            <meshStandardMaterial
              color={isWet ? '#26444a' : '#3a3833'}
              roughness={isWet ? 0.14 : 0.92}
              metalness={isWet ? 0.25 : 0}
            />
          </mesh>
          {[-4.5, 0, 4.5].map((gx, gi) => (
            <mesh key={gi} position={[gx, 0.01, 0]} receiveShadow>
              <boxGeometry args={[1.2, 0.025, 0.44]} />
              <meshStandardMaterial color="#595750" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 2. Chandran's Tea Shop */}
      <ChandranTeaShop />

      {/* 3. KSRTC Bus Stop */}
      <BusStopShelter />

      {/* 4. Vayanashala Reading Room */}
      <VayanashalaBuilding />

      {/* 5. Small Market */}
      <SmallMarket />

      {/* 6. Football Ground */}
      <FootballGround />

      {/* 7. Residential Streets (4 Distinct Tiled-Roof Kerala Houses) */}
      <KeralaHouse
        position={MENON_HOUSE_POS}
        wallColor="#f0e3ca"
        signTitle="മേനോൻ വീട്"
        signSubtitle="MENON HOUSE"
        withLateriteWall
      />
      <KeralaHouse
        position={WEST_HOUSE_POS}
        wallColor="#e6cfa4"
        signTitle="കുട്ടൻ തറവാട്"
        signSubtitle="KUTTAN THARAVADU (HOME)"
        isPlayerHome
      />
      <KeralaHouse
        position={LAKSHMI_HOUSE_POS}
        wallColor="#dce6dc"
        signTitle="ലക്ഷ്മി നിവാസ്"
        signSubtitle="LAKSHMI NIVAS"
        withLateriteWall
      />
      <KeralaHouse
        position={VARGHESE_HOUSE_POS}
        wallColor="#eedac8"
        signTitle="വർഗീസ് വില്ല"
        signSubtitle="VARGHESE VILLA"
        withLateriteWall
      />

      {/* 8. Canal & Walkable Bridges */}
      <CanalAndBridges />

      {/* 9. Festival Ground */}
      <FestivalGround />

      {/* Coconut Trees & Tropical Plants */}
      {COCONUT_TREES.map((tree) => (
        <CoconutTree key={tree.id} tree={tree} />
      ))}

      {/* Laterite Moss Patches (slippery during rain) */}
      {SLIPPERY_MOSS_ZONES.map((zone) => (
        <group
          key={zone.id}
          position={[zone.position[0], 0.022, zone.position[2]]}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[zone.radius, 18]} />
            <meshStandardMaterial
              color={isWet ? '#377333' : '#58693c'}
              roughness={isWet ? 0.14 : 0.92}
              metalness={isWet ? 0.25 : 0.0}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.004, -0.25]}>
            <circleGeometry args={[zone.radius * 0.55, 14]} />
            <meshStandardMaterial
              color={isWet ? '#478f40' : '#657845'}
              roughness={isWet ? 0.12 : 0.92}
              metalness={isWet ? 0.28 : 0.0}
            />
          </mesh>
        </group>
      ))}

      <BananaPlant position={[-7.8, 0, -33.2]} scale={1.05} />
      <BananaPlant position={[-20.8, 0, -34.0]} scale={1.1} />
      <BananaPlant position={[19.2, 0, 11.2]} scale={1.0} />
      <BananaPlant position={[-20.2, 0, 31.8]} scale={1.12} />

      <TropicalShrub position={[6.5, 0, 5.2]} withFlowers />
      <TropicalShrub position={[-6.8, 0, 5.4]} withFlowers />
      <TropicalShrub position={[-25.5, 0, -5.0]} />
      <TropicalShrub position={[-25.5, 0, 6.2]} withFlowers />
      <TropicalShrub position={[26.2, 0, -4.8]} withFlowers />
      <TropicalShrub position={[15.5, 0, -27.5]} withFlowers />
      <TropicalShrub position={[-45.0, 0, 14.0]} />
      <TropicalShrub position={[-45.0, 0, -14.0]} withFlowers />
    </group>
  );
}
