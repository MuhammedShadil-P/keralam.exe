import { useMemo } from 'react';
import { Line, Sky } from '@react-three/drei';
import { ELECTRIC_POLE_POSITIONS, WIRE_SPANS } from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { isEventActive } from '../../systems/eventManager';
import { resolveEffectiveLighting } from '../../systems/lighting';

// Subset of poles that carry active PointLights to keep GPU shader load fast
const LAMP_POINTLIGHT_INDICES = new Set([0, 1, 2, 7, 11]);

export function LightingRig() {
  const { state } = useGameStore();
  const isPowerCutActive = isEventActive(state.eventManager, 'power_cut');
  const preset = resolveEffectiveLighting(state.timeOfDay, state.weather, isPowerCutActive);
  const shadowSize =
    state.settings.graphicsQuality === 'high'
      ? 2048
      : state.settings.graphicsQuality === 'medium'
        ? 1536
        : 1024;
  const lampsOn =
    !isPowerCutActive &&
    (state.timeOfDay === 'evening' ||
      state.timeOfDay === 'night' ||
      state.weather === 'heavy_rain');

  const wireCurves = useMemo(() => {
    return WIRE_SPANS.map(([aIdx, bIdx]) => {
      const a = ELECTRIC_POLE_POSITIONS[aIdx]!;
      const b = ELECTRIC_POLE_POSITIONS[bIdx]!;
      const midX = (a[0] + b[0]) * 0.5;
      const midZ = (a[2] + b[2]) * 0.5;
      return [
        [a[0], 4.55, a[2]] as [number, number, number],
        [midX, 4.18, midZ] as [number, number, number],
        [b[0], 4.55, b[2]] as [number, number, number],
      ];
    });
  }, []);

  return (
    <>
      <color attach="background" args={[preset.skyColor]} />
      <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />

      {preset.showSkyDome && (
        <Sky
          distance={450000}
          sunPosition={[preset.sunPosition[0], preset.sunPosition[1], preset.sunPosition[2]]}
          inclination={preset.sunInclination}
          azimuth={preset.sunAzimuth}
          turbidity={state.timeOfDay === 'evening' ? 8.5 : 3.2}
          rayleigh={state.timeOfDay === 'evening' ? 2.8 : 1.1}
          mieCoefficient={0.005}
          mieDirectionalG={0.82}
        />
      )}

      <ambientLight color={preset.ambientColor} intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={[preset.hemiSkyColor, preset.hemiGroundColor, preset.hemiIntensity]}
      />

      <directionalLight
        position={[preset.sunPosition[0], preset.sunPosition[1], preset.sunPosition[2]]}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Kerala Electric Poles & Street Lamps */}
      {ELECTRIC_POLE_POSITIONS.map((pos, index) => (
        <group key={`pole_${index}`} position={[pos[0], pos[1], pos[2]]}>
          {/* Timber / weathered concrete pole */}
          <mesh position={[0, 2.35, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.11, 4.7, 8]} />
            <meshStandardMaterial color="#594a3c" roughness={0.85} />
          </mesh>
          {/* Top insulator cross-arm */}
          <mesh position={[0, 4.5, 0]} castShadow>
            <boxGeometry args={[0.75, 0.08, 0.08]} />
            <meshStandardMaterial color="#3c423f" roughness={0.75} />
          </mesh>
          {/* Lamp bracket arm */}
          <mesh position={[0, 3.85, 0.26]} castShadow>
            <boxGeometry args={[0.07, 0.07, 0.56]} />
            <meshStandardMaterial color="#3c423f" roughness={0.7} />
          </mesh>
          {/* Lamp shade & glowing bulb */}
          <mesh position={[0, 3.78, 0.48]}>
            <coneGeometry args={[0.2, 0.12, 10]} />
            <meshStandardMaterial color="#2f3834" roughness={0.6} />
          </mesh>
          <mesh position={[0, 3.7, 0.48]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial
              color="#ffe2a3"
              emissive="#ffaa40"
              emissiveIntensity={preset.lampEmissiveIntensity}
              roughness={0.2}
            />
          </mesh>
          {/* Panchayat Horn Loudspeaker on Kavala Junction Pole (index 0) */}
          {index === 0 && (
            <group
              position={[0.25, 3.1, 0.1]}
              rotation={[
                state.damageControlStage === 'investigate_speaker' ||
                state.damageControlStage === 'prove_innocence'
                  ? 0.45
                  : 0.1,
                0.5,
                0,
              ]}
            >
              <mesh rotation={[0, 0, -Math.PI / 2]} castShadow>
                <coneGeometry args={[0.24, 0.45, 12, 1, true]} />
                <meshStandardMaterial color="#dedad0" roughness={0.5} side={2} />
              </mesh>
            </group>
          )}
          {lampsOn && LAMP_POINTLIGHT_INDICES.has(index) && (
            <pointLight
              position={[0, 3.5, 0.48]}
              color="#ffae52"
              intensity={preset.lampIntensity}
              distance={18}
              decay={1.7}
            />
          )}
        </group>
      ))}

      {/* Overhead Electric Wires */}
      {wireCurves.map((pts, i) => (
        <Line key={`wire_${i}`} points={pts} color="#262a2d" lineWidth={1.2} />
      ))}
    </>
  );
}
