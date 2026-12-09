import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, ArrowDown, ArrowRight, Accessibility, Palette, ChevronLeft, ChevronRight } from 'lucide-react';
import { v34Profile, v34Services } from '../data/v34Data';
import { prefillBrief } from '../utils/briefPrefillV34';
import { justClamped } from '../utils/scrollGateV34';
import { guideDone } from '../utils/guideV34';
import { useViewportV34 } from '../utils/useViewportV34';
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

// Phones: how long each role stays up (arrive, wave, do its thing) before the next one comes in.
const STORY_MS = 5200;

// Where the three role props float: left of the body, right of the body, beside the head.
const PROP_SPOTS = [
  [-1.12, 1.2, 0.25],
  [1.12, 0.9, 0.3],
  [0.98, 2.0, -0.15]
];
// Masks for the role-coloured room light (centred on the figure, above or beside the text).
const AMBIENT_TOP = 'radial-gradient(ellipse 80% 46% at 50% 34%, #000 0%, rgba(0,0,0,0.4) 48%, transparent 78%)';
const AMBIENT_SIDE = 'radial-gradient(ellipse 46% 80% at 25% 50%, #000 0%, rgba(0,0,0,0.4) 48%, transparent 78%)';

// Full-screen phones: props tuck in closer so the figure itself can be drawn bigger.
const PROP_SPOTS_TIGHT = [
  [-0.94, 1.2, 0.25],
  [0.94, 0.86, 0.3],
  [0.84, 2.02, -0.15]
];

export const HERO_PERSONAS_V34 = v34Services.map((srv) => ({
  ...srv,
  badge: srv.title,
  ...PERSONA_3D[srv.id]
}));

function SwirlMorphAvatarStage({
  personaIdx,
  targetSpinUnitsRef,
  onSyncVisualIdx,
  liteMode,
  onCycleNext,
  fill = false,
  immersive = false,
  reserveRef = null,
  lookRef = null
}) {
  const fillRef = useRef(fill);
  fillRef.current = fill;
  // Immersive (phones): the canvas fills the screen and the text overlays its lower part;
  // reserveRef says how much of the screen the text covers, lookRef where a held finger is.
  const immersiveRef = useRef(immersive);
  immersiveRef.current = immersive;
  // Kept in a ref so a new callback never tears down and rebuilds the WebGL scene.
  const cycleNextRef = useRef(onCycleNext);
  cycleNextRef.current = onCycleNext;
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
    const lastSize = { w, h };
    let lastReserve = { bottom: -1, right: -1 };
    const updateCam = (cw, ch) => {
      lastSize.w = cw;
      lastSize.h = ch;
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(17));
      if (immersiveRef.current) {
        // Full-screen scene: frame the figure in the space above (or beside) the text. The view is
        // shifted, not tilted, so the floor and light carry on underneath the text.
        const rv = reserveRef?.current || { bottom: 0, right: 0 };
        lastReserve = { bottom: rv.bottom, right: rv.right };
        const rt = 34; // the progress bars along the top
        const rb = Math.min(ch * 0.6, rv.bottom || 0);
        const rr = Math.min(cw * 0.6, rv.right || 0);
        const shiftY = rb - rt; // move the picture's centre to the middle of the free space
        const fullW = cw + rr;
        const fullH = ch + shiftY;
        camera.aspect = fullW / fullH;
        camera.setViewOffset(fullW, fullH, rr, shiftY, cw, ch);
        const freeH = ch - rb - rt;
        const dist = Math.max((1.3 * fullH) / (freeH * tanHalf), (1.26 * fullH) / ((cw - rr) * tanHalf), 4.4);
        camera.position.set(0, 1.55, dist);
        camera.lookAt(0, 1.1, 0);
      } else {
        camera.clearViewOffset();
        const aspect = cw / Math.max(1, ch);
        camera.aspect = aspect;
        if (fillRef.current) {
          // Phones: pull back just enough that the figure and its props fit whatever space the stage has.
          const dist = Math.max(1.42 / tanHalf, 1.5 / (tanHalf * aspect), 4.4);
          camera.position.set(0, 1.3, dist);
          camera.lookAt(0, 1.08, 0);
        } else {
          camera.position.set(0, 1.32, aspect < 0.9 ? 6.0 : 5.25);
          camera.lookAt(0, 0.95, 0);
        }
      }
      camera.updateProjectionMatrix();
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

    // Stage: a soft spotlight from above, a pool of light on the floor and a contact shadow.
    const accent0 = HERO_PERSONAS_V34[0].accentNum;
    const radialTexture = (inner, outer) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, inner);
      grd.addColorStop(1, outer);
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    };

    const poolMat = new THREE.MeshBasicMaterial({
      map: radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
      color: accent0,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), poolMat);
    pool.rotation.x = -Math.PI / 2;
    worldGroup.add(pool);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: radialTexture('rgba(0,0,0,0.9)', 'rgba(0,0,0,0)'),
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    worldGroup.add(shadow);

    // Light shaft: brightest near the source, fading toward the floor and at its edges.
    const beamMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(accent0) }, uOpacity: { value: 0.2 } },
      vertexShader: `
        varying float vH;
        varying float vFacing;
        void main() {
          vH = uv.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vH;
        varying float vFacing;
        void main() {
          float a = uOpacity * (0.15 + 0.85 * pow(vH, 1.2)) * pow(vFacing, 1.6);
          gl_FragColor = vec4(uColor * a, a);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 1.3, 3.8, 48, 1, true), beamMat);
    beam.position.y = 1.9;
    worldGroup.add(beam);

    const topLight = new THREE.SpotLight(0xfff4e0, 16, 12, 0.48, 0.7, 2);
    topLight.position.set(0, 4.4, 0.9);
    topLight.target.position.set(0, 0.9, 0);
    scene.add(topLight, topLight.target);

    // Immersive: specks of dust drifting up through the light.
    let motes = null;
    let moteMat = null;
    const MOTES = 70;
    const moteRadius = (y) => (1.3 - (1.16 * y) / 3.8) * 0.8;
    if (immersiveRef.current && !liteMode) {
      const pos = new Float32Array(MOTES * 3);
      for (let i = 0; i < MOTES; i++) {
        const y = Math.random() * 3.6;
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * moteRadius(y);
        pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      moteMat = new THREE.PointsMaterial({
        map: radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
        color: accent0,
        size: 0.06,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      motes = new THREE.Points(moteGeo, moteMat);
      worldGroup.add(motes);
    }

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

    // Three small role props float in fixed spots beside the figure (one set per role).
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
      poolMat.color.setHex(p.accentNum);
      beamMat.uniforms.uColor.value.setHex(p.accentNum);
      moteMat?.color.setHex(p.accentNum);
      rimLight.color.setHex(p.accentNum);
      accentSpot.color.setHex(p.rimNum);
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
      cycleNextRef.current?.();
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onDomClick);

    // Immersive: tilting the phone turns the scene a little, like looking around a real object.
    // (Works where the browser shares tilt without asking; nothing is prompted for.)
    const tilt = { x: 0, y: 0, on: false };
    let tiltBase = null;
    const clamp1 = (v) => Math.max(-1, Math.min(1, v));
    const onOrient = (e) => {
      if (e.beta == null || e.gamma == null) return;
      const ang = (window.screen.orientation && window.screen.orientation.angle) || window.orientation || 0;
      let x = e.gamma;
      let y = e.beta;
      if (ang === 90) {
        x = e.beta;
        y = -e.gamma;
      } else if (ang === -90 || ang === 270) {
        x = -e.beta;
        y = e.gamma;
      }
      if (!tiltBase) tiltBase = { x, y };
      // The resting pose slowly follows however the phone is being held.
      tiltBase.x += (x - tiltBase.x) * 0.01;
      tiltBase.y += (y - tiltBase.y) * 0.01;
      tilt.x = clamp1((x - tiltBase.x) / 18);
      tilt.y = clamp1(-(y - tiltBase.y) / 18);
      tilt.on = true;
    };
    if (immersiveRef.current && !liteMode) window.addEventListener('deviceorientation', onOrient);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          updateCam(nw, nh);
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
    let lastVisCheck = 0;
    let prevNow = performance.now();
    const startMs = prevNow;

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      if (!onScreen) {
        prevNow = now;
        // Observers can miss a jump into a pinned stage, so re-check the real position now and then.
        if (now - lastVisCheck < 400) return;
        lastVisCheck = now;
        const r = container.getBoundingClientRect();
        if (r.bottom < -120 || r.top > window.innerHeight + 120) return;
        onScreen = true;
      }
      const dt = Math.min(0.05, Math.max(0.002, (now - prevNow) / 1000));
      prevNow = now;
      const t = (now - startMs) / 1000;
      clock = t;

      if (immersiveRef.current) {
        const rv = reserveRef?.current;
        if (rv && (rv.bottom !== lastReserve.bottom || rv.right !== lastReserve.right)) updateCam(lastSize.w, lastSize.h);
      }

      if (!liteMode) {
        // Where the figure looks: a held finger first, then phone tilt, then the mouse.
        const look = lookRef?.current;
        const lx = look?.active ? look.x : tilt.on ? tilt.x : pointer.x;
        const ly = look?.active ? look.y : tilt.on ? tilt.y : pointer.y;
        worldGroup.rotation.y += (lx * 0.28 - worldGroup.rotation.y) * 0.06;
        worldGroup.rotation.x += (-ly * 0.1 - worldGroup.rotation.x) * 0.06;
        const rig = rigs[activeVisualIdxRef.current];
        if (rig) {
          rig.head.rotation.y += (lx * 0.45 - rig.head.rotation.y) * 0.1;
          rig.head.rotation.x += (-ly * 0.16 - rig.head.rotation.x) * 0.1;
          rig.update(t);
        }
        if (motes) {
          const arr = motes.geometry.attributes.position.array;
          for (let i = 0; i < MOTES; i++) {
            let y = arr[i * 3 + 1] + dt * (0.1 + (i % 5) * 0.03);
            if (y > 3.6) {
              y = 0;
              const a = Math.random() * Math.PI * 2;
              const r = Math.sqrt(Math.random()) * moteRadius(0);
              arr[i * 3] = Math.cos(a) * r;
              arr[i * 3 + 2] = Math.sin(a) * r;
            }
            arr[i * 3 + 1] = y;
            arr[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.03;
          }
          motes.geometry.attributes.position.needsUpdate = true;
          moteMat.opacity = 0.7 * Math.min(1, 0.4 + beamMat.uniforms.uOpacity.value * 2);
        }
        // Gentle hover; the floor shadow tightens and fades as the figure rises.
        const hover = 0.14 + Math.sin(t * 1.7) * 0.06;
        characterRig.position.y = hover;
        const lift = (hover - 0.08) / 0.12;
        shadow.scale.setScalar(1.05 - lift * 0.22);
        shadowMat.opacity = 0.78 - lift * 0.26;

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
        const N = HERO_PERSONAS_V34.length;
        const roundedIdx = ((Math.round(u) % N) + N) % N;
        if (roundedIdx !== activeVisualIdxRef.current) {
          applyVisualPersona(roundedIdx);
          syncCallbackRef.current?.(roundedIdx);
        }

        // The spotlight flares while the figure spins to the next role.
        const velFactor = Math.min(1, Math.abs(targetSpinUnitsRef.current - u) * 2.2);
        beamMat.uniforms.uOpacity.value = 0.2 + velFactor * 0.32;
        poolMat.opacity = 0.5 + velFactor * 0.3;
        characterRig.scale.setScalar(1 - velFactor * 0.045);
      } else {
        characterRig.rotation.y = 0;
        characterRig.position.y = 0.12;
        characterRig.scale.setScalar(1);
      }

      const bob = liteMode ? 0 : 1;
      const spots = immersiveRef.current ? PROP_SPOTS_TIGHT : PROP_SPOTS;
      orbiters.forEach((m, idx) => {
        const [x, y, z] = spots[idx];
        m.position.set(x, y + Math.sin(t * 1.4 + idx * 2.1) * 0.08 * bob, z);
        m.rotation.y = Math.sin(t * 0.8 + idx) * 0.5 * bob;
        m.rotation.z = Math.sin(t * 1.1 + idx) * 0.12 * bob;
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
      window.removeEventListener('deviceorientation', onOrient);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else {
            o.material.map?.dispose();
            o.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [liteMode]);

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
    <div
      className={`relative w-full flex items-center justify-center ${
        fill ? 'h-full' : 'h-[320px] sm:h-[420px] lg:h-[490px]'
      }`}
    >
      {!immersive && (
        <div
          className="absolute inset-8 rounded-full blur-[90px] opacity-20 pointer-events-none transition-colors duration-500"
          style={{ backgroundColor: activePersona.accentHex }}
        />
      )}

      <div
        ref={mountRef}
        className="w-full h-full cursor-pointer relative z-10"
        role="img"
        aria-label={`3D avatar of Pronay as the ${activePersona.role}`}
      />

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
  const { compact, landscapePhone } = useViewportV34();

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
      guideDone('roles');
      manualSpinRef.current = { active: true, scrollY: window.scrollY };
      targetSpinUnitsRef.current = normalized;
      setPersonaIdx(normalized);
      onSelectTrack?.(HERO_PERSONAS_V34[normalized].track);
    },
    [onSelectTrack]
  );

  useEffect(() => {
    if (liteMode || compact) return;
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
  }, [liteMode, compact]);

  // ---- Phones & tablets: roles play like Stories ------------------------------------------
  // The section fills the screen and scrolls normally (never held). Bars along the top fill
  // while each role waves and works, then the next role comes in. Tap right / swipe left for
  // the next one, tap left / swipe right to go back, press and hold to pause.
  const stageRef = useRef(null);
  const copyRef = useRef(null);
  const [fitsScreen, setFitsScreen] = useState(true);
  const stories = compact && !liteMode && fitsScreen;
  const [storyRun, setStoryRun] = useState(0); // restarts the current bar
  // How much of the screen the text covers (the 3D scene frames the figure in the rest),
  // and where a held finger is (the figure looks at it).
  const reserveRef = useRef({ bottom: 0, right: 0 });
  const [reserve, setReserve] = useState({ bottom: 0, right: 0 });
  const lookRef = useRef({ x: 0, y: 0, active: false });
  const [storyInView, setStoryInView] = useState(false);
  const [storyHeld, setStoryHeld] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);

  // Odd screens (big font settings, tiny or folded displays): if the copy can't fit next to a
  // decent-sized figure, fall back to a normal block so nothing is ever cut off.
  useEffect(() => {
    setFitsScreen(true);
  }, [compact, landscapePhone]);
  useLayoutEffect(() => {
    if (!stories) return;
    const stage = stageRef.current;
    const copy = copyRef.current;
    if (!stage || !copy) return;
    const room = landscapePhone ? stage.offsetHeight - 16 : stage.offsetHeight * 0.64;
    // Sideways, the text column is stretched to full height, so measure its content instead.
    const used = landscapePhone ? (copy.firstElementChild || copy).offsetHeight : copy.offsetHeight;
    if (used > room) setFitsScreen(false);
  }, [stories, landscapePhone]);

  useLayoutEffect(() => {
    if (!stories) return undefined;
    const copy = copyRef.current;
    if (!copy) return undefined;
    const measure = () => {
      const next = landscapePhone ? { bottom: 0, right: copy.offsetWidth } : { bottom: copy.offsetHeight, right: 0 };
      reserveRef.current = next;
      setReserve((cur) => (cur.bottom === next.bottom && cur.right === next.right ? cur : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(copy);
    return () => ro.disconnect();
  }, [stories, landscapePhone]);

  // While the roles fill the screen, the site's header and section pill step aside.
  useEffect(() => {
    if (!stories) return undefined;
    const el = stageRef.current;
    if (!el) return undefined;
    const root = document.documentElement;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.9) root.setAttribute('data-pj-immersive', '');
        else root.removeAttribute('data-pj-immersive');
      },
      { threshold: [0, 0.5, 0.9, 1] }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      root.removeAttribute('data-pj-immersive');
    };
  }, [stories]);

  // Only play while the roles are actually on screen and the tab is visible.
  useEffect(() => {
    if (!stories) return undefined;
    const el = stageRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setStoryInView(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [stories]);

  const stepStory = useCallback(
    (delta, quiet = false) => {
      const N = HERO_PERSONAS_V34.length;
      const next = Math.round(targetSpinUnitsRef.current) + delta;
      const idx = ((next % N) + N) % N;
      targetSpinUnitsRef.current = next;
      setPersonaIdx(idx);
      setStoryRun((r) => r + 1);
      onSelectTrack?.(HERO_PERSONAS_V34[idx].track);
      if (!quiet) {
        soundEngine.playClick();
        guideDone('roles');
        try {
          navigator.vibrate?.(8); // a light tick where phones support it
        } catch {
          /* not supported */
        }
      }
    },
    [onSelectTrack]
  );

  // Tap zones and swipes on the figure. Vertical drags stay with the browser (touch-action: pan-y).
  const gestureRef = useRef(null);
  const lookAt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    lookRef.current = {
      x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
      y: Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1))),
      active: true
    };
  };
  const onStoryMove = (e) => {
    if (gestureRef.current) lookAt(e);
  };
  const onStoryDown = (e) => {
    lookAt(e);
    const g = { x: e.clientX, y: e.clientY, held: false, timer: null };
    g.timer = setTimeout(() => {
      g.held = true;
      setStoryHeld(true);
    }, 260);
    gestureRef.current = g;
  };
  const endStoryGesture = () => {
    const g = gestureRef.current;
    gestureRef.current = null;
    if (g) clearTimeout(g.timer);
    lookRef.current = { ...lookRef.current, active: false };
    setStoryHeld(false);
    return g;
  };
  const onStoryUp = (e) => {
    const g = endStoryGesture();
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepStory(dx < 0 ? 1 : -1);
    } else if (!g.held && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const r = e.currentTarget.getBoundingClientRect();
      stepStory(e.clientX - r.left < r.width * 0.33 ? -1 : 1);
    }
  };

  const pickRole = useCallback(
    (idx) => {
      const N = HERO_PERSONAS_V34.length;
      const i = ((idx % N) + N) % N;
      if (stories) stepStory(i - personaIdx);
      else selectPersona(i);
    },
    [stories, stepStory, personaIdx, selectPersona]
  );

  // Header slides away while you scroll down and comes back as soon as you scroll up.
  const headerRef = useRef(null);
  const [headerH, setHeaderH] = useState(72);
  const [headerHidden, setHeaderHidden] = useState(false);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setHeaderH(el.offsetHeight));
    ro.observe(el);
    let lastY = window.scrollY;
    let raf = null;
    const update = () => {
      raf = null;
      const y = window.scrollY;
      const dy = y - lastY;
      if (justClamped()) {
        lastY = y;
        return;
      }
      if (y < 80 || el.contains(document.activeElement)) setHeaderHidden(false);
      else if (dy > 6) setHeaderHidden(true);
      else if (dy < -6) setHeaderHidden(false);
      if (Math.abs(dy) > 6) lastY = y;
    };
    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect();
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const activePersona = HERO_PERSONAS_V34[personaIdx] || HERO_PERSONAS_V34[0];

  const renderStage = (fill, immersive = false) => (
    <SwirlMorphAvatarStage
      personaIdx={personaIdx}
      targetSpinUnitsRef={targetSpinUnitsRef}
      onSyncVisualIdx={handleSyncVisualIdx}
      liteMode={liteMode}
      fill={fill}
      immersive={immersive}
      reserveRef={reserveRef}
      lookRef={lookRef}
      onCycleNext={() => pickRole(personaIdx + 1)}
    />
  );

  // Four small dots: where you are in the roles, and a way to jump between them.
  const roleDots = (
    <div
      className="flex items-center -my-3"
      role="group"
      aria-label="Choose a role"
      data-guide="roles"
      data-guide-at="0.375,0.5"
    >
      {HERO_PERSONAS_V34.map((p, i) => {
        const on = i === personaIdx;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => pickRole(i)}
            aria-label={`Show the ${p.role}`}
            aria-current={on ? 'step' : undefined}
            className="h-11 w-7 flex items-center justify-center cursor-pointer group"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 ${
                on ? 'w-5' : 'w-1.5 bg-white/30 group-hover:bg-white/60'
              }`}
              style={on ? { backgroundColor: p.accentHex } : undefined}
            />
          </button>
        );
      })}
    </div>
  );

  // Role copy for phones and tablets: fixed line counts so the figure never jumps between roles.
  const renderCopy = (side) => (
    <div className={side ? 'text-left space-y-2' : 'text-center space-y-2.5 [@media(max-height:700px)]:space-y-2'}>
      <div className={`flex items-center gap-2 ${side ? '' : 'justify-center'}`}>
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">What I do</span>
        {!stories && roleDots}
      </div>
      <div key={`role-${personaIdx}`} className="pj-role-in">
        <h2
          className={`font-instrument font-normal text-white leading-none ${
            side ? 'text-3xl' : 'text-[2.4rem] [@media(max-height:700px)]:text-[2rem]'
          }`}
        >
          The{' '}
          <span className="italic transition-colors duration-300" style={{ color: activePersona.accentHex }}>
            {activePersona.role}.
          </span>
        </h2>
        <span className="font-mono text-xs font-semibold mt-1.5 block" style={{ color: activePersona.accentHex }}>
          {activePersona.title}
        </span>
      </div>
      <p
        key={`sum-${personaIdx}`}
        className={`pj-role-in pj-role-in-2 text-sm text-white/80 leading-normal max-w-md ${
          side
            ? 'line-clamp-2 min-h-[3em]'
            : 'mx-auto line-clamp-3 min-h-[4.5em] [@media(max-height:700px)]:line-clamp-2 [@media(max-height:700px)]:min-h-[3em]'
        }`}
      >
        {activePersona.summary}
      </p>
      <p className="font-mono text-xs text-white/70 truncate">
        <span className="text-white font-semibold">{activePersona.price}</span>
        <span className="text-white/60"> · </span>
        {activePersona.priceNote}
      </p>
      <div className={`flex gap-2.5 ${side ? '' : 'justify-center'}`}>
        <a
          href={`#${activePersona.demo.target}`}
          aria-label={activePersona.demo.label}
          onClick={() => soundEngine.playClick()}
          className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 text-white hover:bg-white/10 font-mono text-xs transition-colors whitespace-nowrap"
        >
          <span>See the demo</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
        <a
          href="#project"
          onClick={() => {
            soundEngine.playClick();
            prefillBrief({ scope: activePersona.scope, budgetId: activePersona.budgetId });
          }}
          className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-xs font-bold transition-colors whitespace-nowrap"
        >
          <span>Brief this</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="bg-[#050506] text-white">
      <div aria-hidden="true" style={{ height: headerH }} />
      <header
        ref={headerRef}
        data-hidden={headerHidden ? 'true' : 'false'}
        onFocus={() => setHeaderHidden(false)}
        className={`pj-chrome fixed top-0 inset-x-0 z-40 bg-[#050506]/85 backdrop-blur-md border-b border-white/10 transition-transform duration-300 ease-out ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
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

      {stories ? (
        /* Beat 2 (phones & tablets): the whole screen is the 3D scene, roles play like Stories */
        <section
          ref={(el) => {
            avatarRunwayRef.current = el;
            stageRef.current = el;
          }}
          id="avatars"
          data-settle="enter"
          className="relative pj-fullvh overflow-hidden bg-[#050506]"
        >
          {/* Role-coloured light filling the room around the figure; it shifts with each role. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-colors duration-700"
            style={{
              backgroundColor: activePersona.accentHex,
              opacity: 0.22,
              WebkitMaskImage: landscapePhone ? AMBIENT_SIDE : AMBIENT_TOP,
              maskImage: landscapePhone ? AMBIENT_SIDE : AMBIENT_TOP
            }}
          />

          <div className="absolute inset-0">{renderStage(true, true)}</div>

          {/* Keep the words readable where they sit over the scene, and darken the edges a touch. */}
          <div
            aria-hidden="true"
            className={`absolute pointer-events-none from-[#050506] via-[#050506]/85 to-transparent ${
              landscapePhone ? 'inset-y-0 right-0 w-[60%] bg-gradient-to-l' : 'inset-x-0 bottom-0 h-[50%] bg-gradient-to-t'
            }`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#050506]/75 to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 140px 24px rgba(0,0,0,0.55)' }}
          />

          {/* Progress: one bar per role; the current one fills, then the next role comes in. */}
          <div
            className="absolute top-0 inset-x-0 z-30 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] flex gap-1.5"
            role="group"
            aria-label="Choose a role"
          >
            {HERO_PERSONAS_V34.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => pickRole(i)}
                aria-label={`Show the ${p.role}`}
                aria-current={i === personaIdx ? 'step' : undefined}
                className="flex-1 h-6 -my-2 flex items-center cursor-pointer"
              >
                <span className="block w-full h-[3px] rounded-full bg-white/20 overflow-hidden">
                  <span
                    key={i === personaIdx ? `run-${storyRun}` : 'idle'}
                    className="block h-full w-full origin-left rounded-full"
                    onAnimationEnd={i === personaIdx ? () => stepStory(1, true) : undefined}
                    style={{
                      backgroundColor: i === personaIdx ? p.accentHex : '#ffffff',
                      transform: i < personaIdx ? 'scaleX(1)' : i > personaIdx ? 'scaleX(0)' : undefined,
                      animation: i === personaIdx ? `pj-story ${STORY_MS}ms linear forwards` : 'none',
                      animationPlayState:
                        i === personaIdx && storyInView && !storyHeld && !pageHidden ? 'running' : 'paused'
                    }}
                  />
                </span>
              </button>
            ))}
          </div>

          {/* The figure's space: tap left / right, swipe, or press and hold (he looks at your finger).
              Vertical scrolling passes straight through. */}
          <div
            data-guide="roles"
            className="absolute top-0 left-0 z-20 select-none"
            style={{
              right: reserve.right,
              bottom: reserve.bottom,
              touchAction: 'pan-y',
              WebkitTouchCallout: 'none'
            }}
            onPointerDown={onStoryDown}
            onPointerMove={onStoryMove}
            onPointerUp={onStoryUp}
            onPointerCancel={endStoryGesture}
            onContextMenu={(e) => e.preventDefault()}
          >
            <ChevronLeft
              aria-hidden="true"
              className={`absolute left-1.5 top-1/2 -translate-y-1/2 w-6 h-6 text-white/35 transition-opacity ${
                storyHeld ? 'opacity-0' : ''
              }`}
            />
            <ChevronRight
              aria-hidden="true"
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 text-white/55 transition-opacity ${
                storyHeld ? 'opacity-0' : ''
              }`}
            />
          </div>

          <div
            ref={copyRef}
            className={`absolute z-30 ${
              landscapePhone
                ? 'right-0 inset-y-0 w-1/2 pl-2 pr-6 flex flex-col justify-center'
                : 'inset-x-0 bottom-0 px-5 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]'
            }`}
          >
            {renderCopy(landscapePhone)}
          </div>
        </section>
      ) : compact ? (
        /* Beat 2 (phones, reduced motion or screens too small to pin): a simple block, dots switch roles */
        <section ref={avatarRunwayRef} id="avatars" className="relative border-t border-white/10 py-10">
          <div className="max-w-xl mx-auto px-5">
            <div className="h-[340px]">{renderStage(true)}</div>
            <div className="mt-4">{renderCopy(false)}</div>
          </div>
        </section>
      ) : (
        /* Beat 2 (desktop): sticky stage, roles follow the scroll */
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
                {renderStage(false)}
              </div>
  
              <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-2 justify-center lg:justify-start">
                    <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">
                      What I do
                    </span>
                    {roleDots}
                  </div>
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
                    aria-label={activePersona.demo.label}
                    onClick={() => soundEngine.playClick()}
                    className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 text-white hover:bg-white/10 font-mono text-xs transition-colors"
                  >
                    <span>See the demo</span>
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
      )}
    </div>
  );
}
