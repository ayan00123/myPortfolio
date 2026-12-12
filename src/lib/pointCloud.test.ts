import { describe, expect, it } from 'vitest';
import {
  buildPointCloudData,
  computeBorderBackgroundMask,
  computeLuminance,
  estimateDepth,
  shouldIncludePixel,
  type ImageDataLike,
} from './pointCloud';

function makeSyntheticPortrait(width: number, height: number): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const inSubject =
        x >= Math.floor(width * 0.3) &&
        x <= Math.floor(width * 0.7) &&
        y >= Math.floor(height * 0.2);

      if (inSubject) {
        // Textured blue shirt / warm skin tone in center
        data[idx] = y < height * 0.5 ? 210 : 35;
        data[idx + 1] = y < height * 0.5 ? 165 : 95;
        data[idx + 2] = y < height * 0.5 ? 130 : 155;
        data[idx + 3] = 255;
      } else {
        // Uniform cream wall backdrop along outer edges
        data[idx] = 228;
        data[idx + 1] = 218;
        data[idx + 2] = 200;
        data[idx + 3] = 255;
      }
    }
  }
  return { width, height, data };
}

describe('pointCloud', () => {
  it('computes perceptual luminance between 0 and 1', () => {
    expect(computeLuminance(0, 0, 0)).toBe(0);
    expect(computeLuminance(255, 255, 255)).toBeCloseTo(1, 5);
    expect(computeLuminance(255, 0, 0)).toBeCloseTo(0.299, 3);
  });

  it('gives higher 3D depth to central facial coordinates than outer corners', () => {
    const centerDepth = estimateDepth(0, 0.16, 0.8, 0.5);
    const cornerDepth = estimateDepth(0.95, -0.95, 0.2, 0.5);
    expect(centerDepth).toBeGreaterThan(cornerDepth);
  });

  it('isolates connected backdrop while preserving interior foreground subject', () => {
    const img = makeSyntheticPortrait(40, 60);
    const mask = computeBorderBackgroundMask(img, 40);

    // Top-left wall pixel should be marked as background (1)
    expect(mask[0]).toBe(1);
    // Center face pixel should be preserved as foreground (0)
    const faceIdx = Math.floor(60 * 0.35) * 40 + Math.floor(40 * 0.5);
    expect(mask[faceIdx]).toBe(0);
    // Lower shirt pixel should be preserved as foreground (0)
    const shirtIdx = Math.floor(60 * 0.8) * 40 + Math.floor(40 * 0.5);
    expect(mask[shirtIdx]).toBe(0);
  });

  it('removes disconnected stray edge islands outside the main portrait silhouette', () => {
    const img = makeSyntheticPortrait(40, 60);
    // Inject a 2x2 dark/colorful wall-trim artifact isolated in the upper-left wall
    for (let y = 8; y <= 9; y++) {
      for (let x = 4; x <= 5; x++) {
        const idx = (y * 40 + x) * 4;
        img.data[idx] = 20;
        img.data[idx + 1] = 20;
        img.data[idx + 2] = 20;
        img.data[idx + 3] = 255;
      }
    }

    const mask = computeBorderBackgroundMask(img, 40);
    // Disconnected stray island must be masked out as background (1)
    expect(mask[8 * 40 + 4]).toBe(1);
    expect(mask[9 * 40 + 5]).toBe(1);
    // Main portrait center remains foreground (0)
    expect(mask[Math.floor(60 * 0.4) * 40 + Math.floor(40 * 0.5)]).toBe(0);
  });

  it('filters pixels properly across dark, light, and alpha modes', () => {
    expect(shouldIncludePixel(255, 255, 255, 0, 'alpha', 30)).toBe(false);
    expect(shouldIncludePixel(10, 10, 10, 255, 'dark', 30)).toBe(false);
    expect(shouldIncludePixel(200, 200, 200, 255, 'dark', 30)).toBe(true);
    expect(shouldIncludePixel(250, 250, 250, 255, 'light', 30)).toBe(false);
    expect(shouldIncludePixel(40, 60, 120, 255, 'light', 30)).toBe(true);
  });

  it('builds consistent typed buffers for Three.js Points geometry', () => {
    const img = makeSyntheticPortrait(40, 60);
    const cloud = buildPointCloudData(img, {
      targetColumns: 40,
      depthStrength: 0.5,
      bgMode: 'auto',
      bgThreshold: 40,
    });

    expect(cloud.count).toBeGreaterThan(0);
    expect(cloud.positions.length).toBe(cloud.count * 3);
    expect(cloud.colors.length).toBe(cloud.count * 3);
    expect(cloud.randoms.length).toBe(cloud.count * 3);
    expect(cloud.luminances.length).toBe(cloud.count);
    expect(cloud.aspectRatio).toBeCloseTo(40 / 60, 5);
  });
});
