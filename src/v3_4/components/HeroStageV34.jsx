import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, ArrowDown, ArrowRight, Accessibility, RotateCw, Palette } from 'lucide-react';
import { v34Profile, v34Services } from '../data/v34Data';
import { prefillBrief } from '../utils/briefPrefillV34';
import { createVoxelRig, buildOrbitProps, voxelMeshes } from '../avatar/voxelPronayV34';
// Tile 1 Canvas: Animated Pixelated Iridescent Mosaic "P"
export function PixelMosaicP({ liteMode }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const draw = () => {
      t += liteMode ? 0.008 : 0.028;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Clip path shaped cleanly like a bold geometric "P"
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.08);
      ctx.lineTo(w * 0.62, h * 0.08);
      ctx.bezierCurveTo(w * 0.94, h * 0.08, w * 0.94, h * 0.6, w * 0.6, h * 0.6);
      ctx.lineTo(w * 0.36, h * 0.6);
      ctx.lineTo(w * 0.36, h * 0.92);
      ctx.lineTo(w * 0.12, h * 0.92);
      ctx.closePath();

      // Inner counter-hole of P (clockwise)
      ctx.moveTo(w * 0.36, h * 0.24);
      ctx.lineTo(w * 0.36, h * 0.44);
      ctx.lineTo(w * 0.56, h * 0.44);
      ctx.bezierCurveTo(w * 0.72, h * 0.44, w * 0.72, h * 0.24, w * 0.56, h * 0.24);
      ctx.closePath();
      ctx.clip('evenodd');

      // Pixel grid cells sweeping smoothly across P silhouette
      const cols = 14;
      const rows = 16;
      const cellW = w / cols;
      const cellH = h / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = c / cols;
          const ny = r / rows;
          const dx = nx - mouseRef.current.x;
          const dy = ny - mouseRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const wave = Math.sin(nx * 5.2 + ny * 4.1 - t * 2.2) + Math.cos(dist * 9 - t * 3);
          const hue = (205 + wave * 68 + nx * 90 + t * 18) % 360;
          const light = 58 + Math.sin(wave) * 18;
          ctx.fillStyle = `hsl(${hue}, 82%, ${light}%)`;
          ctx.fillRect(c * cellW, r * cellH, Math.ceil(cellW), Math.ceil(cellH));
        }
      }
      ctx.restore();

      if (!liteMode) {
        animId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [liteMode]);

  return (
    <canvas
      ref={canvasRef}
      width={220}
      height={240}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mouseRef.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      }}
      onClick={() => soundEngine.playClick()}
      className="w-full h-full cursor-crosshair"
      aria-label="Interactive pixel shader monogram P"
    />
  );
}
import { soundEngine } from '../../v2/utils/soundEngine';

// 3D look per service; copy, prices and demo links come from v34Services.
const PERSONA_3D = {
  brand: { tab: 'AI shoots', track: 'brand', accentHex: '#FF5D3A', accentNum: 0xff5d3a, rimNum: 0xf5a623, outfitNum: 0x3a2321 },
  web: { tab: 'Web & 3D', track: 'web', accentHex: '#38BDF8', accentNum: 0x38bdf8, rimNum: 0x2548ff, outfitNum: 0x1b2436 },
  product: { tab: 'Ops tools', track: 'product', accentHex: '#818CF8', accentNum: 0x818cf8, rimNum: 0x38bdf8, outfitNum: 0x1f2136 },
  strategy: { tab: 'Strategy', track: 'product', accentHex: '#34D399', accentNum: 0x34d399, rimNum: 0xa78bfa, outfitNum: 0x162621 }
};

export const HERO_PERSONAS_V34 = v34Services.map((srv) => ({
  ...srv,
  badge: srv.title,
  ...PERSONA_3D[srv.id]
}));

function SwirlMorphAvatarStage({ personaIdx, targetSpinUnitsRef, onSyncVisualIdx, liteMode, onCycleNext }) {
  const mountRef = useRef(null);
  const activeVisualIdxRef = useRef(personaIdx);
  const applyVisualPersonaRef = useRef(null);
  const currentUnitsRef = useRef(personaIdx);
  const syncCallbackRef = useRef(onSyncVisualIdx);
  syncCallbackRef.current = onSyncVisualIdx;
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (liteMode) {
      currentUnitsRef.current = personaIdx;
      applyVisualPersonaRef.current?.(personaIdx);
    }
  }, [personaIdx, liteMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = container.clientWidth || 440;
    const h = container.clientHeight || 420;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    const updateCam = (cw, ch) => {
      const aspect = cw / Math.max(1, ch);
      camera.position.set(0, 1.32, aspect < 0.9 ? 6.0 : 5.25);
      camera.lookAt(0, 0.95, 0);
    };
    updateCam(w, h);

    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.5);
    keyLight.position.set(3.5, 6, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(HERO_PERSONAS_V34[0].accentNum, 5.8, 16);
    rimLight.position.set(-3.2, 2.4, 2.2);
    scene.add(rimLight);

    const accentSpot = new THREE.PointLight(HERO_PERSONAS_V34[0].rimNum, 4.8, 16);
    accentSpot.position.set(3.4, 1.6, -2.0);
    scene.add(accentSpot);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf4f5f7,
      metalness: 0.9,
      roughness: 0.12
    });
    const outfitMat = new THREE.MeshStandardMaterial({
      color: HERO_PERSONAS_V34[0].outfitNum,
      metalness: 0.3,
      roughness: 0.42
    });
    const auraMat = new THREE.MeshStandardMaterial({
      color: HERO_PERSONAS_V34[0].accentNum,
      emissive: HERO_PERSONAS_V34[0].accentNum,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.2
    });

    const pedestalOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.055, 20, 72),
      chromeMat
    );
    pedestalOuter.rotation.x = Math.PI * 0.48;
    pedestalOuter.position.y = -0.02;
    worldGroup.add(pedestalOuter);

    const pedestalDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.38, 0.11, 48),
      outfitMat
    );
    pedestalDisc.position.y = -0.08;
    worldGroup.add(pedestalDisc);

    const swirlRingMat = new THREE.MeshBasicMaterial({
      color: HERO_PERSONAS_V34[0].accentNum,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    });
    const swirlRing = new THREE.Mesh(new THREE.RingGeometry(1.48, 1.66, 64), swirlRingMat);
    swirlRing.rotation.x = -Math.PI * 0.48;
    swirlRing.position.y = 0.01;
    worldGroup.add(swirlRing);

    const characterRig = new THREE.Group();
    worldGroup.add(characterRig);

    // Voxel likeness of Pronay, one outfit + prop set per role.
    const VOXEL = 0.056;
    const voxelGeo = new THREE.BoxGeometry(VOXEL * 0.97, VOXEL * 0.97, VOXEL * 0.97);
    const voxelMat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.04 });
    const voxelGlowMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const rigs = HERO_PERSONAS_V34.map((persona) => {
      const rig = createVoxelRig(persona.id, {
        geometry: voxelGeo,
        litMaterial: voxelMat,
        glowMaterial: voxelGlowMat,
        size: VOXEL
      });
      characterRig.add(rig.group);
      return rig;
    });

    // Three small role props orbit the figure (one set per role).
    const PROP_VOXEL = 0.045;
    const propGeo = new THREE.BoxGeometry(PROP_VOXEL * 0.96, PROP_VOXEL * 0.96, PROP_VOXEL * 0.96);
    const orbiters = [0, 1, 2].map(() => {
      const slot = new THREE.Group();
      worldGroup.add(slot);
      return slot;
    });
    const orbitSets = HERO_PERSONAS_V34.map((persona) =>
      buildOrbitProps(persona.id, persona.accentNum).map(({ grid, pivot }, i) => {
        const prop = new THREE.Group();
        voxelMeshes(grid, propGeo, voxelMat, voxelGlowMat, PROP_VOXEL, pivot).forEach((m) => prop.add(m));
        orbiters[i].add(prop);
        return prop;
      })
    );
    let clock = 0;

    const applyVisualPersona = (idx) => {
      activeVisualIdxRef.current = idx;
      const p = HERO_PERSONAS_V34[idx] || HERO_PERSONAS_V34[0];
      const changed = rigs[idx] && !rigs[idx].group.visible;
      rigs.forEach((rig, i) => {
        rig.group.visible = i === idx;
      });
      orbitSets.forEach((set, i) => set.forEach((prop) => (prop.visible = i === idx)));
      if (changed) rigs[idx].wave(clock);
      outfitMat.color.setHex(p.outfitNum);
      auraMat.color.setHex(p.accentNum);
      auraMat.emissive.setHex(p.accentNum);
      rimLight.color.setHex(p.accentNum);
      accentSpot.color.setHex(p.rimNum);
      swirlRingMat.color.setHex(p.accentNum);
    };

    applyVisualPersonaRef.current = applyVisualPersona;
    applyVisualPersona(activeVisualIdxRef.current);


    const pointer = new THREE.Vector2(0, 0);
    const onPointerMove = (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };
    const onDomClick = () => {
      onCycleNext?.();
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onDomClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          updateCam(nw, nh);
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      }
    });
    resizeObserver.observe(container);

    let onScreen = true;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
      },
      { rootMargin: '120px' }
    );
    visibilityObserver.observe(container);

    let animId;
    let prevNow = performance.now();
    const startMs = prevNow;

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      if (!onScreen) {
        prevNow = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.002, (now - prevNow) / 1000));
      prevNow = now;
      const t = (now - startMs) / 1000;
      clock = t;

      if (!liteMode) {
        worldGroup.rotation.y += (pointer.x * 0.28 - worldGroup.rotation.y) * 0.06;
        worldGroup.rotation.x += (-pointer.y * 0.1 - worldGroup.rotation.x) * 0.06;
        const rig = rigs[activeVisualIdxRef.current];
        if (rig) {
          rig.head.rotation.y += (pointer.x * 0.35 - rig.head.rotation.y) * 0.1;
          rig.head.rotation.x += (-pointer.y * 0.12 - rig.head.rotation.x) * 0.1;
          rig.update(t);
        }
        characterRig.position.y = Math.sin(t * 2.1) * 0.035;
        pedestalOuter.rotation.z = t * 0.32;

        // Smooth continuous scroll-coupled swirl capped so a fast swipe never skips roles
        const targetUnits = targetSpinUnitsRef.current;
        const diff = targetUnits - currentUnitsRef.current;
        if (Math.abs(diff) > 0.002) {
          const speed = Math.min(2.15, Math.max(0.55, Math.abs(diff) * 4.2));
          const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
          currentUnitsRef.current += step;
        } else {
          currentUnitsRef.current = targetUnits;
        }

        const u = currentUnitsRef.current;
        characterRig.rotation.y = u * Math.PI * 2;

        // Visual persona swaps right at 180° back-facing midpoint (k + 0.5)
        const roundedIdx = Math.max(0, Math.min(HERO_PERSONAS_V34.length - 1, Math.round(u)));
        if (roundedIdx !== activeVisualIdxRef.current) {
          applyVisualPersona(roundedIdx);
          syncCallbackRef.current?.(roundedIdx);
        }

        const velFactor = Math.min(1, Math.abs(targetSpinUnitsRef.current - u) * 2.2);
        swirlRing.scale.setScalar(1 + velFactor * 0.26);
        swirlRingMat.opacity = 0.22 + velFactor * 0.48;
        characterRig.scale.setScalar(1 - velFactor * 0.045);
      } else {
        characterRig.rotation.y = 0;
        characterRig.scale.setScalar(1);
        swirlRing.scale.setScalar(1);
        swirlRingMat.opacity = 0.24;
      }

      // Phones get a tighter, lower orbit so props never cross the face.
      const compact = camera.aspect < 0.9;
      const rx = compact ? 1.3 : 1.68;
      const rz = compact ? 0.6 : 0.85;
      const baseY = compact ? 0.55 : 0.95;
      orbiters.forEach((m, idx) => {
        const ang = t * 0.65 + (idx * Math.PI * 2) / 3;
        m.position.set(Math.cos(ang) * rx, baseY + Math.sin(t * 1.8 + idx) * 0.16, Math.sin(ang) * rz);
        m.rotation.y = Math.sin(t * 0.9 + idx) * 0.6;
        m.rotation.z = Math.sin(t * 1.3 + idx) * 0.15;
      });

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onDomClick);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [liteMode, onCycleNext]);

  const activePersona = HERO_PERSONAS_V34[personaIdx] || HERO_PERSONAS_V34[0];

  if (webglFailed) {
    return (
      <div className="w-full h-[320px] sm:h-[400px] flex flex-col items-center justify-center text-center p-6 rounded-3xl border border-white/15 bg-white/[0.03]">
        <Palette className="w-10 h-10 mb-3" style={{ color: activePersona.accentHex }} />
        <p className="font-instrument text-3xl text-white">The {activePersona.role}</p>
        <p className="font-mono text-xs text-white/70 mt-1">{activePersona.badge}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[490px] flex items-center justify-center">
      <div
        className="absolute inset-8 rounded-full blur-[90px] opacity-25 pointer-events-none transition-colors duration-500"
        style={{ backgroundColor: activePersona.accentHex }}
      />

      <div
        ref={mountRef}
        className="w-full h-full cursor-pointer relative z-10"
        role="img"
        aria-label={`3D avatar of Pronay as the ${activePersona.role}`}
      />

      <button
        type="button"
        onClick={onCycleNext}
        className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 min-h-[44px] px-4 rounded-full bg-white/10 hover:bg-white hover:text-black backdrop-blur-md border border-white/20 text-xs font-mono text-white flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
      >
        <RotateCw className="w-3.5 h-3.5" />
        <span>Next service</span>
      </button>
    </div>
  );
}

export default function HeroStageV34({
  soundEnabled,
  onToggleSound,
  liteMode,
  onToggleLiteMode,
  onSelectTrack,
  liveTime
}) {
  const avatarRunwayRef = useRef(null);
  const targetSpinUnitsRef = useRef(0);
  const manualSpinRef = useRef({ active: false, scrollY: 0 });
  const [bezierOffset, setBezierOffset] = useState({ x: 0, y: 0 });
  const [personaIdx, setPersonaIdx] = useState(0);

  const handleSyncVisualIdx = useCallback(
    (idx) => {
      setPersonaIdx(idx);
      onSelectTrack?.(HERO_PERSONAS_V34[idx].track);
    },
    [onSelectTrack]
  );

  const selectPersona = useCallback(
    (idx) => {
      const n = HERO_PERSONAS_V34.length;
      const normalized = ((idx % n) + n) % n;
      soundEngine.playStamp();
      manualSpinRef.current = { active: true, scrollY: window.scrollY };
      targetSpinUnitsRef.current = normalized;
      setPersonaIdx(normalized);
      onSelectTrack?.(HERO_PERSONAS_V34[normalized].track);
    },
    [onSelectTrack]
  );

  useEffect(() => {
    if (liteMode) return;
    let rafId = null;

    const updatePersonaOnScroll = () => {
      rafId = null;
      if (manualSpinRef.current.active) {
        if (Math.abs(window.scrollY - manualSpinRef.current.scrollY) < 40) {
          return;
        }
        manualSpinRef.current.active = false;
      }

      const runway = avatarRunwayRef.current;
      if (!runway) return;

      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(480, runway.offsetHeight - window.innerHeight);
      const rawOffset = Math.max(0, 48 - rect.top);
      const progress = Math.min(1, rawOffset / scrollable);

      // The spin finishes at 70% of the runway so the last role holds on screen before the page moves on.
      const spin = Math.min(1, progress / 0.7);
      targetSpinUnitsRef.current = spin * (HERO_PERSONAS_V34.length - 1);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updatePersonaOnScroll);
    };

    updatePersonaOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [liteMode]);

  const activePersona = HERO_PERSONAS_V34[personaIdx] || HERO_PERSONAS_V34[0];

  return (
    <div className="bg-[#050506] text-white">
      {/* Clean Client-Facing Header */}
      <header className="sticky top-0 z-40 bg-[#050506]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-10 py-3.5 flex items-center justify-between gap-2 sm:gap-4">
          <a href="#top" className="flex items-center gap-2.5 group min-w-0">
            <span className="w-7 h-7 rounded-full bg-white text-black font-mono text-xs font-bold flex items-center justify-center group-hover:scale-105 transition-transform">
              PJ
            </span>
            <div className="leading-tight">
              <span className="font-inter text-xs font-semibold tracking-wider uppercase block">
                {v34Profile.name}
              </span>
              <span className="font-mono text-[11px] text-white/60 hidden sm:block">
                Mumbai · {liveTime} IST
              </span>
            </div>
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 font-mono text-xs uppercase tracking-wider text-white/70">
            <a href="#avatars" className="hover:text-white transition-colors">Services</a>
            <a href="#work" className="hover:text-white transition-colors">Demos</a>
            <a href="#chessboard" className="hover:text-white transition-colors">Experience</a>
            <a href="#manifesto" className="hover:text-white transition-colors">How I work</a>
            <a href="#services" className="hover:text-white transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className="h-11 min-w-[44px] md:h-9 px-2.5 justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-mono text-white/80 flex items-center gap-1.5 cursor-pointer transition-colors"
              title={soundEnabled ? 'Mute sound' : 'Turn sound on'}
              aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-white/60" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleLiteMode();
              }}
              className={`h-11 min-w-[44px] md:h-9 px-2.5 justify-center rounded-full border text-[11px] font-mono flex items-center gap-1 cursor-pointer transition-colors ${
                liteMode
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-white/15 bg-white/5 hover:bg-white/10 text-white/70'
              }`}
              title="Reduce motion"
              aria-label="Reduce motion"
              aria-pressed={liteMode}
            >
              <Accessibility className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{liteMode ? 'Reduced Motion' : 'Motion'}</span>
            </button>

            <a
              href="#project"
              onClick={() => soundEngine.playClick()}
              className="h-11 md:h-9 px-3 sm:px-4 inline-flex items-center rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-xs font-bold transition-colors whitespace-nowrap"
            >
              Start a brief<span aria-hidden="true" className="hidden sm:inline">&nbsp;→</span>
            </a>
          </div>
        </div>
      </header>

      {/* Beat 1: Classic Iconic Opener */}
      <section id="top" className="max-w-5xl mx-auto px-5 sm:px-10 pt-10 sm:pt-16 pb-12 sm:pb-16 text-center flex flex-col items-center">
        <div className="flex items-center gap-2 mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-xs text-white/70 tracking-wide text-left sm:text-center">
            {v34Profile.availability}
          </span>
        </div>

        <div className="flex items-center justify-center gap-5 sm:gap-8 mb-9">
          <div className="w-32 h-36 sm:w-44 sm:h-48 shrink-0">
            <PixelMosaicP liteMode={liteMode} />
          </div>

          <div
            onPointerMove={(e) => {
              if (liteMode) return;
              const r = e.currentTarget.getBoundingClientRect();
              setBezierOffset({
                x: ((e.clientX - r.left) / r.width - 0.5) * 14,
                y: ((e.clientY - r.top) / r.height - 0.5) * 14
              });
            }}
            onClick={() => soundEngine.playClick()}
            className="relative w-32 h-36 sm:w-44 sm:h-48 p-2 border-2 border-[#2F80ED] cursor-pointer shrink-0"
            title="Interactive vector glyph"
          >
            <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -top-1.5 -left-1.5"></span>
            <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -top-1.5 -right-1.5"></span>
            <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -bottom-1.5 -left-1.5"></span>
            <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -bottom-1.5 -right-1.5"></span>

            <svg viewBox="0 0 140 160" className="w-full h-full overflow-visible">
              <path
                d="M 86 14 L 116 14 L 116 106 C 116 140 84 150 62 146 C 36 142 24 122 24 100 L 52 96 C 52 110 60 118 72 118 C 82 118 86 112 86 98 Z"
                fill="#FFFFFF"
                stroke="#2F80ED"
                strokeWidth="2.5"
              />
              <line
                x1="86"
                y1="98"
                x2={106 + bezierOffset.x}
                y2={132 + bezierOffset.y}
                stroke="#2F80ED"
                strokeWidth="2"
              />
              <circle cx="86" cy="98" r="4" fill="#FFFFFF" stroke="#2F80ED" strokeWidth="2" />
              <circle cx={106 + bezierOffset.x} cy={132 + bezierOffset.y} r="4" fill="#2F80ED" />
              <g transform={`translate(${108 + bezierOffset.x}, ${134 + bezierOffset.y})`}>
                <polygon points="0,0 0,16 4,12 10,12" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
              </g>
            </svg>
            <span aria-hidden="true" className="absolute -bottom-6 left-0 font-mono text-[11px] text-[#5B9BF0]">
              Vector · System
            </span>
          </div>
        </div>

        <h1 className="font-inter text-3xl sm:text-5xl xl:text-[54px] font-semibold tracking-[-0.03em] leading-[1.14] max-w-4xl mb-6">
          Brand shoots, storefronts &amp; ops tools from one{' '}
          <span className="relative inline-block px-2.5 py-0.5 border border-[#2F80ED] mt-1 font-instrument italic font-normal text-white">
            problem-first builder.
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -top-1 -left-1"></span>
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -top-1 -right-1"></span>
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -bottom-1 -left-1"></span>
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -bottom-1 -right-1"></span>
          </span>
        </h1>

        <p className="text-sm sm:text-base text-white/75 max-w-2xl leading-relaxed mb-8">
          I&rsquo;m Pronay—an engineer, ex-startup co-founder, ex-HUL agency operator and certified
          product manager in Mumbai. No portfolio here: everything on this page is a working demo
          you can try before you hire me.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <a
            href="#project"
            onClick={() => soundEngine.playClick()}
            className="h-12 px-6 inline-flex items-center gap-2 rounded-full bg-white text-black hover:bg-emerald-300 font-inter text-sm font-semibold transition-colors"
          >
            <span>Start a brief</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="#avatars"
            onClick={() => soundEngine.playClick()}
            className="h-12 px-6 inline-flex items-center gap-2 rounded-full border border-white/25 text-white hover:bg-white/10 font-inter text-sm font-medium transition-colors"
          >
            <span>See what I do</span>
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Beat 2: Swirl-Morph 3D Stage (Zero pills, zero floating head badge, crisp non-text step dots) */}
      <section
        ref={avatarRunwayRef}
        id="avatars"
        className={`relative border-t border-white/10 overflow-x-clip ${
          liteMode ? 'py-12' : 'min-h-[280vh]'
        }`}
      >
        <div
          className={`${
            liteMode ? '' : 'sticky top-12 min-h-[calc(100vh-3rem)]'
          } max-w-6xl mx-auto px-5 sm:px-10 py-8 sm:py-12 flex flex-col justify-center`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 w-full">
              <SwirlMorphAvatarStage
                personaIdx={personaIdx}
                targetSpinUnitsRef={targetSpinUnitsRef}
                onSyncVisualIdx={handleSyncVisualIdx}
                liteMode={liteMode}
                onCycleNext={() => selectPersona(personaIdx + 1)}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
              <div
                className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center lg:justify-start gap-2 w-full sm:w-auto"
                role="tablist"
                aria-label="Services"
              >
                {HERO_PERSONAS_V34.map((p, idx) => {
                  const isSel = idx === personaIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={isSel}
                      onClick={() => selectPersona(idx)}
                      className={`min-h-[44px] px-3.5 rounded-full border font-mono text-xs transition-colors cursor-pointer ${
                        isSel ? 'text-black font-semibold' : 'border-white/20 text-white/75 hover:text-white hover:border-white/45'
                      }`}
                      style={isSel ? { backgroundColor: p.accentHex, borderColor: p.accentHex } : undefined}
                    >
                      {p.tab}
                    </button>
                  );
                })}
              </div>

              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60 block mb-2">
                  What I do · {personaIdx + 1} of {HERO_PERSONAS_V34.length}
                </span>
                <h2 className="font-instrument text-4xl sm:text-5xl font-normal text-white leading-tight">
                  The{' '}
                  <span
                    className="italic transition-colors duration-300"
                    style={{ color: activePersona.accentHex }}
                  >
                    {activePersona.role}.
                  </span>
                </h2>
                <span
                  className="font-mono text-xs font-semibold mt-1 block"
                  style={{ color: activePersona.accentHex }}
                >
                  {activePersona.title}
                </span>
              </div>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-md min-h-[72px]">
                {activePersona.summary}
              </p>

              <p className="font-mono text-xs text-white/70">
                <span className="text-white font-semibold">{activePersona.price}</span>
                <span className="text-white/60"> · </span>
                {activePersona.priceNote}
              </p>

              <div className="flex flex-wrap justify-center lg:justify-start gap-2.5">
                <a
                  href={`#${activePersona.demo.target}`}
                  onClick={() => soundEngine.playClick()}
                  className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 text-white hover:bg-white/10 font-mono text-xs transition-colors"
                >
                  <span>{activePersona.demo.label}</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#project"
                  onClick={() => {
                    soundEngine.playClick();
                    prefillBrief({ scope: activePersona.scope, budgetId: activePersona.budgetId });
                  }}
                  className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-xs font-bold transition-colors"
                >
                  <span>Brief this</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
