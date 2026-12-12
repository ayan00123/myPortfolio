import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, Eye, RotateCcw } from 'lucide-react';
import type { PortraitConfig } from '../config/portfolio';
import { buildPointCloudData } from '../lib/pointCloud';
import { portraitFragmentShader, portraitVertexShader } from '../shaders/portraitShaders';

interface PortraitSculptureProps {
  config: PortraitConfig;
}

const CAMERA_FOV = 36;
const WORLD_WIDTH = 2.2;
const STAGE_PADDING = 1.15;

export function PortraitSculpture({ config }: PortraitSculptureProps) {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const photoLayerRef = useRef<HTMLDivElement>(null);

  const [isRevealed, setIsRevealed] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(664 / 1024);

  const targetDissolveRef = useRef(0);
  const currentDissolveRef = useRef(0);

  const toggleReveal = () => {
    setIsRevealed((prev) => {
      const next = !prev;
      targetDissolveRef.current = next ? 1 : 0;
      return next;
    });
  };

  // Allow command palette to trigger click-to-reveal without adding pointer hover handlers
  useEffect(() => {
    const onExternalToggle = () => toggleReveal();
    window.addEventListener('portfolio:toggle-portrait', onExternalToggle);
    return () => window.removeEventListener('portfolio:toggle-portrait', onExternalToggle);
  }, []);

  // Build Three.js point cloud from the single portrait image
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = config.imageSrc;

    img.onload = () => {
      if (disposed || !host) return;

      const imgAspect = img.naturalWidth / img.naturalHeight || 0.65;
      setAspectRatio(imgAspect);

      // Draw to offscreen canvas at manageable resolution for crisp sampling
      const maxDim = 540;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const sampleW = Math.max(64, Math.round(img.naturalWidth * scale));
      const sampleH = Math.max(64, Math.round(img.naturalHeight * scale));

      const offscreen = document.createElement('canvas');
      offscreen.width = sampleW;
      offscreen.height = sampleH;
      const ctx = offscreen.getContext('2d');
      if (!ctx) {
        setHasError(true);
        return;
      }

      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const imageData = ctx.getImageData(0, 0, sampleW, sampleH);

      const cloud = buildPointCloudData(imageData, {
        targetColumns: config.targetColumns,
        depthStrength: config.depthStrength,
        bgMode: config.bgMode,
        bgThreshold: config.bgThreshold,
        worldWidth: WORLD_WIDTH,
      });

      const scene = new THREE.Scene();
      const worldHeight = WORLD_WIDTH / cloud.aspectRatio;
      const fovRad = THREE.MathUtils.degToRad(CAMERA_FOV);
      const cameraZ = (worldHeight * STAGE_PADDING * 0.5) / Math.tan(fovRad * 0.5);

      const width = host.clientWidth || 420;
      const height = host.clientHeight || Math.round(width / imgAspect);
      const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 30);
      camera.position.set(0, 0, cameraZ);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height);
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(cloud.positions, 3));
      geometry.setAttribute('aColor', new THREE.BufferAttribute(cloud.colors, 3));
      geometry.setAttribute('aRandom', new THREE.BufferAttribute(cloud.randoms, 3));
      geometry.setAttribute('aLuminance', new THREE.BufferAttribute(cloud.luminances, 1));

      material = new THREE.ShaderMaterial({
        vertexShader: portraitVertexShader,
        fragmentShader: portraitFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uDissolve: { value: currentDissolveRef.current },
          uPixelRatio: { value: pixelRatio },
          uBasePointSize: { value: config.dotSize },
        },
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const updateSize = () => {
        if (!host || !renderer) return;
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (w <= 0 || h <= 0) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const pr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(pr);
        renderer.setSize(w, h);
        if (material) {
          material.uniforms.uPixelRatio.value = pr;
        }
      };

      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(host);

      setIsReady(true);
      setHasError(false);

      const clock = new THREE.Clock();

      const animate = () => {
        if (disposed) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = reducedMotion ? 0 : clock.getElapsedTime();

        // Smooth dissolve transition between 3D dots and real portrait
        const dissolveStep = reducedMotion ? 0.25 : 0.055;
        currentDissolveRef.current = THREE.MathUtils.lerp(
          currentDissolveRef.current,
          targetDissolveRef.current,
          dissolveStep,
        );
        if (Math.abs(currentDissolveRef.current - targetDissolveRef.current) < 0.001) {
          currentDissolveRef.current = targetDissolveRef.current;
        }

        const d = currentDissolveRef.current;

        if (material) {
          material.uniforms.uTime.value = elapsed;
          material.uniforms.uDissolve.value = d;
        }

        // Sync real photograph overlay directly via DOM ref for 60 FPS crossfade (flat, no hover tilt)
        if (photoLayerRef.current) {
          const photoOpacity = THREE.MathUtils.smoothstep(d, 0.22, 0.92);
          const photoScale = THREE.MathUtils.lerp(1.04, 1.0, photoOpacity);
          const blurPx = (1 - photoOpacity) * 6;

          photoLayerRef.current.style.opacity = photoOpacity.toFixed(4);
          photoLayerRef.current.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
          photoLayerRef.current.style.transform = `scale(${photoScale.toFixed(4)})`;
        }

        renderer?.render(scene, camera);
      };

      animate();
    };

    img.onerror = () => {
      if (!disposed) setHasError(true);
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      if (host) host.innerHTML = '';
    };
  }, [config]);

  const innerFramePercent = `${(100 / STAGE_PADDING).toFixed(2)}%`;

  return (
    <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[400px] lg:max-w-[440px]">
      <div
        role="button"
        tabIndex={0}
        onClick={toggleReveal}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleReveal();
          }
        }}
        aria-pressed={isRevealed}
        aria-label={
          isRevealed
            ? 'Showing real portrait. Click to reform 3D dot sculpture.'
            : 'Showing 3D dot sculpture. Click to dissolve dots and reveal real portrait.'
        }
        className="relative flex w-full cursor-pointer select-none items-center justify-center overflow-hidden rounded-3xl border border-white/12 bg-black shadow-[0_24px_90px_-20px_rgba(0,0,0,0.85)] [-webkit-tap-highlight-color:transparent] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        style={{ aspectRatio: `${aspectRatio}` }}
      >
        {/* Static technical HUD corner brackets */}
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l border-t border-sky-400/45" />
        <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r border-t border-sky-400/45" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-sky-400/45" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b border-r border-sky-400/45" />

        {/* Static telemetry mode readout */}
        <div className="pointer-events-none absolute left-5 top-4 z-10 flex items-center gap-2 font-mono text-[10px] tracking-widest text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>{isRevealed ? 'SYS // RAW_PORTRAIT' : 'SYS // 3D_POINT_CLOUD'}</span>
        </div>

        {/* Real photograph layer revealed on click */}
        <div
          ref={photoLayerRef}
          style={{
            width: innerFramePercent,
            height: innerFramePercent,
            opacity: 0,
          }}
          className="pointer-events-none relative overflow-hidden rounded-2xl shadow-2xl will-change-transform"
        >
          <img
            src={config.imageSrc}
            alt={config.alt}
            draggable={false}
            className="h-full w-full select-none object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070a]/55 via-transparent to-[#06070a]/15"
          />
        </div>

        {/* WebGL Three.js 3D dot sculpture canvas */}
        <div
          ref={canvasHostRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Loading / error fallback */}
        {!isReady && !hasError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-4 py-2 font-mono text-xs text-slate-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
              Building 3D dot sculpture...
            </div>
          </div>
        )}

        {hasError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="font-mono text-xs text-slate-400">
              Could not load portrait image at <code className="text-sky-300">{config.imageSrc}</code>.
            </p>
          </div>
        )}

        {/* Interactive status pill */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#0b0e16]/85 px-3.5 py-1.5 font-mono text-[11px] tracking-wide text-slate-200 shadow-lg backdrop-blur-md">
            {isRevealed ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 text-sky-400" />
                <span>Click to reform 3D dots</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-sky-400" />
                <span>Click to reveal real me</span>
                <Sparkles className="h-3 w-3 text-indigo-300" />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
