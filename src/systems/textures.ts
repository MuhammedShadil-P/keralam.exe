import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCachedTexture(
  key: string,
  width: number,
  height: number,
  repeatX: number,
  repeatY: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getTileRoofTexture(): THREE.CanvasTexture {
  return createCachedTexture('tile_roof', 256, 256, 4, 3, (ctx, w, h) => {
    ctx.fillStyle = '#8b3722';
    ctx.fillRect(0, 0, w, h);

    const cols = 8;
    const rows = 8;
    const cw = w / cols;
    const rh = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = ((r * 7 + c * 13) % 5) * 6 - 12;
        const red = Math.min(255, Math.max(90, 152 + shade));
        const green = Math.min(255, Math.max(40, 62 + Math.floor(shade * 0.5)));
        const blue = Math.min(255, Math.max(25, 40 + Math.floor(shade * 0.3)));
        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        ctx.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2);

        // Tile overlap shadow ridge
        ctx.fillStyle = 'rgba(30, 12, 8, 0.32)';
        ctx.fillRect(c * cw, (r + 1) * rh - 4, cw, 4);
      }
    }
  });
}

export function getLateriteWallTexture(): THREE.CanvasTexture {
  return createCachedTexture('laterite_wall', 256, 256, 4, 2, (ctx, w, h) => {
    ctx.fillStyle = '#7c3420';
    ctx.fillRect(0, 0, w, h);

    const rows = 6;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = ((r * 11 + c * 7) % 5) * 7 - 14;
        ctx.fillStyle = `rgb(${155 + shade}, ${72 + Math.floor(shade * 0.5)}, ${46 + Math.floor(shade * 0.4)})`;
        ctx.fillRect(c * cw + offset + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  });
}

export function getWeatheredPlasterTexture(): THREE.CanvasTexture {
  return createCachedTexture('weathered_plaster', 256, 256, 2, 1, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#e8dcc4');
    grad.addColorStop(0.68, '#d9cbb0');
    grad.addColorStop(1, '#9d957d'); // damp moss stain near bottom
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle plaster mottling
    for (let i = 0; i < 60; i++) {
      const x = (i * 53) % w;
      const y = (i * 97) % h;
      const radius = 8 + (i % 16);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(95, 86, 65, 0.08)' : 'rgba(255, 250, 238, 0.08)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getRoadTexture(isWet: boolean): THREE.CanvasTexture {
  const key = isWet ? 'road_wet' : 'road_dry';
  return createCachedTexture(key, 256, 256, 12, 2, (ctx, w, h) => {
    ctx.fillStyle = isWet ? '#42474c' : '#965035';
    ctx.fillRect(0, 0, w, h);

    // Shoulder dirt wear along top & bottom edges
    ctx.fillStyle = isWet ? 'rgba(65, 50, 38, 0.55)' : 'rgba(116, 62, 39, 0.5)';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 24, w, 24);

    // Gravel speckles or monsoon puddles
    for (let i = 0; i < 45; i++) {
      const x = (i * 67) % w;
      const y = 26 + ((i * 43) % (h - 52));
      if (isWet && i % 4 === 0) {
        ctx.fillStyle = 'rgba(128, 152, 168, 0.36)';
        ctx.beginPath();
        ctx.ellipse(x, y, 22 + (i % 14), 10 + (i % 7), 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isWet ? 'rgba(30, 34, 38, 0.28)' : 'rgba(190, 120, 82, 0.25)';
        ctx.fillRect(x, y, 6 + (i % 8), 4);
      }
    }
  });
}
