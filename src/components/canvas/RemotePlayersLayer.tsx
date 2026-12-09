import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LIVE_MULTIPLAYER_STATE } from '../../multiplayer/multiplayerClient';
import {
  COOP_DELIVERY_POS,
  EMOTE_META,
  type EmoteId,
  type PlayerSnapshot,
} from '../../shared/multiplayerProtocol';
import { useMultiplayer } from '../../state/multiplayerStore';

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function RemotePlayerCharacter({ initialPlayer }: { readonly initialPlayer: PlayerSnapshot }) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyTiltRef = useRef<THREE.Group>(null);
  const munduRef = useRef<THREE.Group>(null);
  const munduFoldRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const smoothPosRef = useRef({ x: initialPlayer.x, y: initialPlayer.y, z: initialPlayer.z });
  const smoothYawRef = useRef(initialPlayer.yaw);
  const walkPhaseRef = useRef(0);
  const madakkiRef = useRef(0);

  const liveMatch = LIVE_MULTIPLAYER_STATE.room?.players.find((p) => p.id === initialPlayer.id);
  const displayName = liveMatch?.name ?? initialPlayer.name;
  const activeEmote: EmoteId | null = liveMatch?.emote ?? initialPlayer.emote;
  const cosmetics = liveMatch?.cosmetics ?? initialPlayer.cosmetics;

  const badgeTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = activeEmote ? 148 : 88;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (activeEmote) {
        ctx.fillStyle = 'rgba(245, 185, 66, 0.96)';
        ctx.beginPath();
        ctx.roundRect(76, 8, canvas.width - 152, 52, 22);
        ctx.fill();
        ctx.fillStyle = '#101613';
        ctx.font = 'bold 28px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(EMOTE_META[activeEmote].bubble, canvas.width / 2, 34);
      }

      const nameTop = activeEmote ? 74 : 12;
      ctx.fillStyle = 'rgba(13, 24, 18, 0.9)';
      ctx.beginPath();
      ctx.roundRect(44, nameTop, canvas.width - 88, 62, 22);
      ctx.fill();
      ctx.strokeStyle = '#7ee8a6';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#f6f3e8';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayName, canvas.width / 2, nameTop + 31);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [displayName, activeEmote]);

  useEffect(() => {
    return () => {
      badgeTexture.dispose();
    };
  }, [badgeTexture]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const latest = LIVE_MULTIPLAYER_STATE.room?.players.find((p) => p.id === initialPlayer.id);
    if (!latest || !rootRef.current) return;

    const posAlpha = Math.min(1, dt * 14);
    smoothPosRef.current.x += (latest.x - smoothPosRef.current.x) * posAlpha;
    smoothPosRef.current.y += (latest.y - smoothPosRef.current.y) * posAlpha;
    smoothPosRef.current.z += (latest.z - smoothPosRef.current.z) * posAlpha;
    smoothYawRef.current = shortestAngleLerp(smoothYawRef.current, latest.yaw, Math.min(1, dt * 14));

    const speed = Math.hypot(latest.vx, latest.vz);
    const isMoving = speed > 0.35 && latest.anim !== 'sit' && latest.anim !== 'slip';
    const targetMadakki = latest.isSprinting && isMoving ? 1 : 0;
    madakkiRef.current += (targetMadakki - madakkiRef.current) * Math.min(1, dt * 10);
    const madakki = madakkiRef.current;

    if (isMoving) {
      walkPhaseRef.current += dt * (latest.isSprinting ? 13.8 : 9.2);
    }

    const elapsed = clock.getElapsedTime();
    const bob = isMoving
      ? Math.abs(Math.sin(walkPhaseRef.current)) * (latest.isSprinting ? 0.05 : 0.03)
      : Math.sin(elapsed * 2.1) * 0.012;

    rootRef.current.position.set(
      smoothPosRef.current.x,
      smoothPosRef.current.y + bob,
      smoothPosRef.current.z,
    );
    rootRef.current.rotation.y = smoothYawRef.current;

    if (munduRef.current) {
      munduRef.current.scale.set(1 + madakki * 0.09, 1 - madakki * 0.54, 1 + madakki * 0.09);
      munduRef.current.position.y = 0.44 + madakki * 0.22;
      munduRef.current.rotation.z = Math.sin(walkPhaseRef.current) * 0.07 * madakki;
    }
    if (munduFoldRef.current) {
      munduFoldRef.current.scale.set(1 + madakki * 0.16, 1 + madakki * 0.72, 1 + madakki * 0.16);
    }

    const swingAmp = latest.isSprinting ? 0.9 : 0.6;
    const swing = isMoving ? Math.sin(walkPhaseRef.current) * swingAmp : 0;
    const limbLerp = Math.min(1, dt * 14);

    if (leftLegRef.current && rightLegRef.current) {
      const targetL =
        latest.anim === 'sit' ? -1.25 : latest.anim === 'jump' ? 0.38 : swing;
      const targetR =
        latest.anim === 'sit' ? -1.25 : latest.anim === 'jump' ? -0.38 : -swing;
      leftLegRef.current.rotation.x += (targetL - leftLegRef.current.rotation.x) * limbLerp;
      rightLegRef.current.rotation.x += (targetR - rightLegRef.current.rotation.x) * limbLerp;
    }

    if (leftArmRef.current && rightArmRef.current) {
      let targetArmL = -swing * 0.78;
      let targetArmR = swing * 0.78;
      if (latest.anim === 'carry') {
        targetArmL = -0.9;
        targetArmR = -0.9;
      } else if (latest.anim === 'interact') {
        targetArmR = -1.0;
      } else if (latest.anim === 'sit') {
        targetArmL = -0.35;
        targetArmR = -0.35;
      }
      leftArmRef.current.rotation.x += (targetArmL - leftArmRef.current.rotation.x) * limbLerp;
      rightArmRef.current.rotation.x += (targetArmR - rightArmRef.current.rotation.x) * limbLerp;
    }

    if (bodyTiltRef.current) {
      const targetTiltX =
        latest.anim === 'slip' ? -0.85 : latest.isSprinting && isMoving ? 0.12 * madakki : 0;
      bodyTiltRef.current.rotation.x +=
        (targetTiltX - bodyTiltRef.current.rotation.x) * Math.min(1, dt * 12);
    }
  });

  return (
    <group ref={rootRef} position={[initialPlayer.x, initialPlayer.y, initialPlayer.z]}>
      <sprite
        position={[0, activeEmote ? 2.45 : 2.3, 0]}
        scale={[2.25, activeEmote ? 0.65 : 0.42, 1]}
      >
        <spriteMaterial map={badgeTexture} transparent depthTest={false} />
      </sprite>

      <group ref={bodyTiltRef}>
        <group ref={leftLegRef} position={[-0.13, 0.72, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <boxGeometry args={[0.14, 0.56, 0.15]} />
            <meshStandardMaterial color="#a9714b" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.66, 0.03]} castShadow>
            <boxGeometry args={[0.16, 0.08, 0.24]} />
            <meshStandardMaterial color="#59351f" roughness={0.88} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.13, 0.72, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <boxGeometry args={[0.14, 0.56, 0.15]} />
            <meshStandardMaterial color="#a9714b" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.66, 0.03]} castShadow>
            <boxGeometry args={[0.16, 0.08, 0.24]} />
            <meshStandardMaterial color="#59351f" roughness={0.88} />
          </mesh>
        </group>

        <group ref={munduRef} position={[0, 0.44, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.25, 0.27, 0.62, 12]} />
            <meshStandardMaterial color={cosmetics.munduColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.268, 0.272, 0.09, 12]} />
            <meshStandardMaterial color={cosmetics.kasavuColor} roughness={0.55} />
          </mesh>
        </group>

        <mesh ref={munduFoldRef} position={[0, 0.74, 0]} castShadow>
          <cylinderGeometry args={[0.265, 0.265, 0.11, 12]} />
          <meshStandardMaterial color="#ece8da" roughness={0.85} />
        </mesh>

        <mesh position={[0, 1.06, 0]} castShadow>
          <boxGeometry args={[0.48, 0.58, 0.28]} />
          <meshStandardMaterial color={cosmetics.shirtColor} roughness={0.78} />
        </mesh>
        <mesh position={[0.17, 1.09, 0.01]} castShadow>
          <boxGeometry args={[0.12, 0.56, 0.31]} />
          <meshStandardMaterial color={cosmetics.thorthuColor} roughness={0.85} />
        </mesh>

        <mesh ref={leftArmRef} position={[-0.32, 1.02, 0]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.15]} />
          <meshStandardMaterial color="#a9714b" roughness={0.75} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.32, 1.02, 0]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.15]} />
          <meshStandardMaterial color="#a9714b" roughness={0.75} />
        </mesh>

        <mesh position={[0, 1.54, 0]} castShadow>
          <sphereGeometry args={[0.2, 14, 14]} />
          <meshStandardMaterial color="#a9714b" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.65, -0.02]} castShadow>
          <sphereGeometry args={[0.198, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#1f2024" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function CoopParcelMesh() {
  const { room } = useMultiplayer();
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const smoothPosRef = useRef({ x: 7.4, y: 0.35, z: -4.3 });
  const smoothTiltRef = useRef(0);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const parcel = LIVE_MULTIPLAYER_STATE.room?.coopParcel;
    if (!parcel || !groupRef.current) return;

    const liftY = parcel.status === 'carrying' ? 0.92 : 0.34;
    const alpha = Math.min(1, dt * 16);
    smoothPosRef.current.x += (parcel.x - smoothPosRef.current.x) * alpha;
    smoothPosRef.current.y += (parcel.y + liftY - smoothPosRef.current.y) * alpha;
    smoothPosRef.current.z += (parcel.z - smoothPosRef.current.z) * alpha;
    smoothTiltRef.current += (parcel.tilt - smoothTiltRef.current) * Math.min(1, dt * 12);

    groupRef.current.position.set(
      smoothPosRef.current.x,
      smoothPosRef.current.y,
      smoothPosRef.current.z,
    );
    groupRef.current.rotation.y = parcel.yaw;
    groupRef.current.rotation.z = smoothTiltRef.current;

    if (ringRef.current) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.08;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  if (!room) return null;
  const parcel = room.coopParcel;
  const ringColor =
    parcel.status === 'carrying'
      ? '#48c774'
      : parcel.status === 'waiting_second'
        ? '#60a5fa'
        : '#f5b942';

  return (
    <group>
      <group ref={groupRef} position={[parcel.x, parcel.y + 0.34, parcel.z]}>
        {/* Large Two-Person Wooden Kavala Parcel Crate */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.56, 0.78]} />
          <meshStandardMaterial color="#b3783b" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.22, 0.58, 0.14]} />
          <meshStandardMaterial color="#f5e3b0" roughness={0.65} />
        </mesh>
        {/* Two Side Rope Handles */}
        <mesh position={[-0.62, 0.04, 0]}>
          <boxGeometry args={[0.1, 0.14, 0.34]} />
          <meshStandardMaterial color="#e09a2b" roughness={0.7} />
        </mesh>
        <mesh position={[0.62, 0.04, 0]}>
          <boxGeometry args={[0.1, 0.14, 0.34]} />
          <meshStandardMaterial color="#e09a2b" roughness={0.7} />
        </mesh>

        {parcel.status !== 'completed' && parcel.status !== 'carrying' && (
          <mesh ref={ringRef} position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 1.18, 28]} />
            <meshStandardMaterial
              color={ringColor}
              emissive={ringColor}
              emissiveIntensity={1.25}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>

      {parcel.status === 'carrying' && (
        <mesh
          position={[COOP_DELIVERY_POS[0], 0.04, COOP_DELIVERY_POS[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.55, 1.95, 32]} />
          <meshStandardMaterial
            color="#48c774"
            emissive="#48c774"
            emissiveIntensity={1.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

export function RemotePlayersLayer() {
  const { room, localPlayerId } = useMultiplayer();
  if (!room) return null;

  const remotes = room.players.filter((p) => p.id !== localPlayerId);

  return (
    <group>
      {remotes.map((player) => (
        <RemotePlayerCharacter key={player.id} initialPlayer={player} />
      ))}
      <CoopParcelMesh />
    </group>
  );
}
