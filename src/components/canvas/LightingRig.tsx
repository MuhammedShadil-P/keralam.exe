import { Sky } from '@react-three/drei';
import { STREET_LAMP_POSITIONS } from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { LIGHTING_PRESETS } from '../../systems/lighting';

export function LightingRig() {
  const { state } = useGameStore();
  const preset = LIGHTING_PRESETS[state.timeOfDay];
  const isEvening = state.timeOfDay === 'evening';

  return (
    <>
      <color attach="background" args={[preset.skyColor]} />
      <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />

      <Sky
        distance={450000}
        sunPosition={[preset.sunPosition[0], preset.sunPosition[1], preset.sunPosition[2]]}
        inclination={preset.sunInclination}
        azimuth={preset.sunAzimuth}
        turbidity={isEvening ? 8.5 : 3.2}
        rayleigh={isEvening ? 2.8 : 1.1}
        mieCoefficient={0.005}
        mieDirectionalG={0.82}
      />

      <ambientLight color={preset.ambientColor} intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={[preset.hemiSkyColor, preset.hemiGroundColor, preset.hemiIntensity]}
      />

      <directionalLight
        position={[preset.sunPosition[0], preset.sunPosition[1], preset.sunPosition[2]]}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={110}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.0005}
      />

      {STREET_LAMP_POSITIONS.map((pos, index) => (
        <group key={`lamp_${index}`} position={[pos[0], pos[1], pos[2]]}>
          {/* Pole */}
          <mesh position={[0, 1.85, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 3.7, 8]} />
            <meshStandardMaterial color="#3c4640" roughness={0.7} metalness={0.35} />
          </mesh>
          {/* Lamp Arm */}
          <mesh position={[0, 3.65, 0.25]} castShadow>
            <boxGeometry args={[0.08, 0.08, 0.55]} />
            <meshStandardMaterial color="#3c4640" roughness={0.7} metalness={0.35} />
          </mesh>
          {/* Glowing Bulb */}
          <mesh position={[0, 3.55, 0.45]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial
              color="#ffe2a3"
              emissive="#ffaa40"
              emissiveIntensity={preset.lampEmissiveIntensity}
              roughness={0.2}
            />
          </mesh>
          {isEvening && (
            <pointLight
              position={[0, 3.35, 0.45]}
              color="#ffae52"
              intensity={preset.lampIntensity}
              distance={14}
              decay={1.8}
            />
          )}
        </group>
      ))}
    </>
  );
}
