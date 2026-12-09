import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3Tuple } from '../../types/game';

const SHARED_SIGN_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

interface SignBoardProps {
  readonly position: Vec3Tuple;
  readonly rotationY?: number;
  readonly width?: number;
  readonly height?: number;
  readonly title: string;
  readonly subtitle?: string;
  readonly bgColor?: string;
  readonly borderColor?: string;
  readonly textColor?: string;
}

export function SignBoard({
  position,
  rotationY = 0,
  width = 2.6,
  height = 0.72,
  title,
  subtitle,
  bgColor = '#1e3528',
  borderColor = '#f5b942',
  textColor = '#fff7e2',
}: SignBoardProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (subtitle) {
        ctx.font = 'bold 42px system-ui, sans-serif';
        ctx.fillText(title, canvas.width / 2, 58);
        ctx.fillStyle = borderColor;
        ctx.font = '600 26px system-ui, sans-serif';
        ctx.fillText(subtitle, canvas.width / 2, 110);
      } else {
        ctx.font = 'bold 44px system-ui, sans-serif';
        ctx.fillText(title, canvas.width / 2, canvas.height / 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [bgColor, borderColor, subtitle, textColor, title]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[width, height, 0.08]}
      geometry={SHARED_SIGN_UNIT_BOX}
      castShadow
    >
      <meshStandardMaterial map={texture} roughness={0.65} />
    </mesh>
  );
}
