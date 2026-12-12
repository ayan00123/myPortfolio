import type { BackgroundMode } from '../config/portfolio';

export interface ImageDataLike {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface PointCloudOptions {
  targetColumns?: number;
  depthStrength?: number;
  bgMode?: BackgroundMode;
  bgThreshold?: number;
  worldWidth?: number;
}

export interface PointCloudData {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  randoms: Float32Array;
  luminances: Float32Array;
  aspectRatio: number;
}

/**
 * Compute perceived luminance in [0, 1] from 8-bit RGB channels.
 */
export function computeLuminance(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * Estimate 3D Z-depth from normalized image coordinates and pixel luminance.
 * Combines a smooth bust/head dome curve with luminance relief so a single
 * 2D portrait yields convincing 3D parallax when tilted toward the cursor.
 */
export function estimateDepth(
  nx: number,
  ny: number,
  luminance: number,
  depthStrength: number,
): number {
  // Center the dome slightly above geometric center to align with head/face.
  const dx = nx / 0.85;
  const dy = (ny - 0.16) / 1.05;
  const radialSq = dx * dx + dy * dy;
  const bustDome = Math.exp(-radialSq * 1.45);

  // Add subtle forward relief for brighter facial/foreground highlights.
  const luminanceRelief = (luminance - 0.35) * 0.42;

  return (bustDome * 0.78 + luminanceRelief - 0.24) * depthStrength;
}

function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Compute a boolean foreground mask (1 = keep, 0 = background) using edge-seeded
 * flood fill so uniform walls/backdrops behind a portrait are cleanly removed
 * without erasing interior highlights on skin or clothing.
 */
export function computeBorderBackgroundMask(
  imageData: ImageDataLike,
  threshold: number,
): Uint8Array {
  const { width, height, data } = imageData;
  const total = width * height;
  const isBg = new Uint8Array(total);
  const visited = new Uint8Array(total);

  if (width === 0 || height === 0) return isBg;

  // Estimate upper-corner backdrop colors from top-left and top-right patches.
  const seeds: Array<[number, number, number]> = [];
  const patchW = Math.max(2, Math.floor(width * 0.08));
  const patchH = Math.max(2, Math.floor(height * 0.05));

  const sampleCorner = (startX: number, endX: number) => {
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let count = 0;
    for (let y = 0; y < patchH; y++) {
      for (let x = startX; x < endX; x++) {
        const idx = (y * width + x) * 4;
        if (data[idx + 3] < 20) continue;
        sr += data[idx];
        sg += data[idx + 1];
        sb += data[idx + 2];
        count++;
      }
    }
    if (count > 0) {
      seeds.push([sr / count, sg / count, sb / count]);
    }
  };

  sampleCorner(0, patchW);
  sampleCorner(Math.max(0, width - patchW), width);

  if (seeds.length === 0) return isBg;

  const matchesBackdrop = (pixelIndex: number): boolean => {
    const i4 = pixelIndex * 4;
    if (data[i4 + 3] < 20) return true;
    const r = data[i4];
    const g = data[i4 + 1];
    const b = data[i4 + 2];
    for (let s = 0; s < seeds.length; s++) {
      if (colorDistance(r, g, b, seeds[s][0], seeds[s][1], seeds[s][2]) <= threshold) {
        return true;
      }
    }
    return false;
  };

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const pIdx = y * width + x;
    if (visited[pIdx]) return;
    visited[pIdx] = 1;
    if (matchesBackdrop(pIdx)) {
      isBg[pIdx] = 1;
      queue[tail++] = pIdx;
    }
  };

  // Seed along top border and upper 55% of left/right borders (above shoulders).
  for (let x = 0; x < width; x++) {
    enqueueIfBg(x, 0);
  }
  const sideMaxY = Math.floor(height * 0.55);
  for (let y = 0; y < sideMaxY; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(width - 1, y);
  }

  // BFS outward across connected backdrop pixels, respecting local color continuity.
  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = (curr - cx) / width;
    const c4 = curr * 4;
    const cr = data[c4];
    const cg = data[c4 + 1];
    const cb = data[c4 + 2];

    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx < width - 1 ? curr + 1 : -1,
      cy > 0 ? curr - width : -1,
      cy < height - 1 ? curr + width : -1,
    ];

    for (let k = 0; k < 4; k++) {
      const nIdx = neighbors[k];
      if (nIdx < 0 || visited[nIdx]) continue;
      visited[nIdx] = 1;
      const n4 = nIdx * 4;
      const localStep = colorDistance(cr, cg, cb, data[n4], data[n4 + 1], data[n4 + 2]);
      if (matchesBackdrop(nIdx) || localStep <= threshold * 0.28) {
        // Guard against bleeding into saturated clothing or dark hair.
        const lum = computeLuminance(data[n4], data[n4 + 1], data[n4 + 2]);
        const maxC = Math.max(data[n4], data[n4 + 1], data[n4 + 2]);
        const minC = Math.min(data[n4], data[n4 + 1], data[n4 + 2]);
        const saturation = maxC > 0 ? (maxC - minC) / maxC : 0;
        if (lum > 0.36 && saturation < 0.42) {
          isBg[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
  }

  // Refine foreground via morphological opening + largest connected component
  // so stray wall moldings or poster edges disconnected from the subject are removed.
  const radius = Math.min(5, Math.max(1, Math.round(width / 90)));
  const eroded = new Uint8Array(total);
  let erodedCount = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (isBg[idx]) continue;

      let keep = true;
      for (let dy = -radius; dy <= radius && keep; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          if (isBg[ny * width + nx]) {
            keep = false;
            break;
          }
        }
      }
      if (keep) {
        eroded[idx] = 1;
        erodedCount++;
      }
    }
  }

  // Fall back to raw !isBg if image is too small for erosion
  const seedMask = erodedCount > 0 ? eroded : new Uint8Array(total);
  if (erodedCount === 0) {
    for (let i = 0; i < total; i++) {
      if (!isBg[i]) seedMask[i] = 1;
    }
  }

  const compIds = new Int32Array(total).fill(-1);
  const compQueue = new Int32Array(total);
  let bestCompId = -1;
  let bestCompSize = 0;
  let nextCompId = 0;

  for (let i = 0; i < total; i++) {
    if (!seedMask[i] || compIds[i] !== -1) continue;
    const cid = nextCompId++;
    let qHead = 0;
    let qTail = 0;
    compIds[i] = cid;
    compQueue[qTail++] = i;

    while (qHead < qTail) {
      const u = compQueue[qHead++];
      const ux = u % width;
      const uy = (u - ux) / width;

      const n0 = ux > 0 ? u - 1 : -1;
      const n1 = ux < width - 1 ? u + 1 : -1;
      const n2 = uy > 0 ? u - width : -1;
      const n3 = uy < height - 1 ? u + width : -1;

      if (n0 >= 0 && seedMask[n0] && compIds[n0] === -1) {
        compIds[n0] = cid;
        compQueue[qTail++] = n0;
      }
      if (n1 >= 0 && seedMask[n1] && compIds[n1] === -1) {
        compIds[n1] = cid;
        compQueue[qTail++] = n1;
      }
      if (n2 >= 0 && seedMask[n2] && compIds[n2] === -1) {
        compIds[n2] = cid;
        compQueue[qTail++] = n2;
      }
      if (n3 >= 0 && seedMask[n3] && compIds[n3] === -1) {
        compIds[n3] = cid;
        compQueue[qTail++] = n3;
      }
    }

    if (qTail > bestCompSize) {
      bestCompSize = qTail;
      bestCompId = cid;
    }
  }

  if (bestCompId === -1) {
    return isBg;
  }

  const refinedBg = new Uint8Array(total).fill(1);
  const dilateRadius = erodedCount > 0 ? radius : 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (compIds[y * width + x] !== bestCompId) continue;
      if (dilateRadius === 0) {
        refinedBg[y * width + x] = 0;
        continue;
      }
      for (let dy = -dilateRadius; dy <= dilateRadius; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -dilateRadius; dx <= dilateRadius; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const nIdx = ny * width + nx;
          if (!isBg[nIdx]) {
            refinedBg[nIdx] = 0;
          }
        }
      }
    }
  }

  return refinedBg;
}

/**
 * Determine whether an individual pixel should be emitted as a dot.
 */
export function shouldIncludePixel(
  r: number,
  g: number,
  b: number,
  a: number,
  bgMode: BackgroundMode,
  bgThreshold: number,
  isBorderBg = false,
): boolean {
  if (a < 32) return false;
  if (bgMode === 'alpha') return true;
  if (bgMode === 'border-flood' || bgMode === 'auto') {
    return !isBorderBg;
  }

  const lum = computeLuminance(r, g, b);
  const normThresh = Math.min(Math.max(bgThreshold / 255, 0.02), 0.95);
  if (bgMode === 'dark') {
    return lum > normThresh;
  }
  if (bgMode === 'light') {
    return lum < 1 - normThresh;
  }
  return true;
}

/**
 * Deterministic pseudo-random helper in [0, 1] for reproducible particle jitter & scatter.
 */
function seededHash(x: number, y: number, salt: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Convert raw RGBA ImageData into GPU-ready typed buffers for Three.js Points.
 */
export function buildPointCloudData(
  imageData: ImageDataLike,
  options: PointCloudOptions = {},
): PointCloudData {
  const {
    targetColumns = 175,
    depthStrength = 0.52,
    bgMode = 'auto',
    bgThreshold = 44,
    worldWidth = 2.2,
  } = options;

  const { width, height, data } = imageData;
  const aspectRatio = height > 0 ? width / height : 1;
  const worldHeight = worldWidth / aspectRatio;

  const step = Math.max(1, Math.round(width / targetColumns));

  // Detect whether image already has meaningful transparency when bgMode is 'auto'.
  let effectiveMode = bgMode;
  if (bgMode === 'auto') {
    let transparentEdges = 0;
    let edgeSamples = 0;
    for (let x = 0; x < width; x += step) {
      edgeSamples++;
      if (data[x * 4 + 3] < 128) transparentEdges++;
    }
    effectiveMode =
      edgeSamples > 0 && transparentEdges / edgeSamples > 0.5 ? 'alpha' : 'border-flood';
  }

  const bgMask =
    effectiveMode === 'border-flood'
      ? computeBorderBackgroundMask(imageData, bgThreshold)
      : null;

  const tempPositions: number[] = [];
  const tempColors: number[] = [];
  const tempRandoms: number[] = [];
  const tempLuminances: number[] = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const pIdx = y * width + x;
      const i4 = pIdx * 4;
      const r = data[i4];
      const g = data[i4 + 1];
      const b = data[i4 + 2];
      const a = data[i4 + 3];

      const isBorderBg = bgMask ? bgMask[pIdx] === 1 : false;
      if (!shouldIncludePixel(r, g, b, a, effectiveMode, bgThreshold, isBorderBg)) {
        continue;
      }

      // Subtle sub-step jitter breaks up artificial scanline patterns.
      const jx = (seededHash(x, y, 1) - 0.5) * step * 0.45;
      const jy = (seededHash(x, y, 2) - 0.5) * step * 0.45;

      const u = (x + jx) / width;
      const v = (y + jy) / height;

      const nx = u * 2 - 1;
      const ny = -(v * 2 - 1);

      const lum = computeLuminance(r, g, b);
      const px = nx * (worldWidth * 0.5);
      const py = ny * (worldHeight * 0.5);
      const pz = estimateDepth(nx, ny, lum, depthStrength);

      tempPositions.push(px, py, pz);
      tempColors.push(r / 255, g / 255, b / 255);
      tempRandoms.push(
        seededHash(x, y, 3),
        seededHash(x, y, 4) * Math.PI * 2,
        0.55 + seededHash(x, y, 5) * 0.9,
      );
      tempLuminances.push(lum);
    }
  }

  return {
    count: tempPositions.length / 3,
    positions: new Float32Array(tempPositions),
    colors: new Float32Array(tempColors),
    randoms: new Float32Array(tempRandoms),
    luminances: new Float32Array(tempLuminances),
    aspectRatio,
  };
}
