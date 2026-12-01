import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, ArrowDown, Accessibility, RotateCw, Palette } from 'lucide-react';
import { v34Profile } from '../data/v34Data';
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

export const HERO_PERSONAS_V34 = [
  {
    id: 'artist',
    role: 'Artist',
    badge: 'Brand Worlds & AI Editorial',
    summary: 'Turning raw product samples into cohesive campaign imagery, tactile packaging, and distinct brand systems.',
    track: 'brand',
    accentHex: '#FF5D3A',
    accentNum: 0xff5d3a,
    rimNum: 0xf5a623,
    outfitNum: 0x3a2321
  },
  {
    id: 'marketer',
    role: 'Marketer',
    badge: '10+ HUL Campaigns & Launch Hooks',
    summary: 'Packaging scroll-stopping campaign angles, YouTube & social distribution, and ad funnels that convert.',
    track: 'brand',
    accentHex: '#F43F5E',
    accentNum: 0xf43f5e,
    rimNum: 0xfbbf24,
    outfitNum: 0x1c191d
  },
  {
    id: 'engineer',
    role: 'Engineer',
    badge: 'B.E. Engineering · 3D Web & Code',
    summary: 'Shipping interactive Three.js experiences, fast React apps, and storefronts engineered for speed.',
    track: 'web',
    accentHex: '#38BDF8',
    accentNum: 0x38bdf8,
    rimNum: 0x2548ff,
    outfitNum: 0x1b2436
  },
  {
    id: 'orchestrator',
    role: 'Orchestrator',
    badge: 'IT Workflows & Team Systems',
    summary: 'Unifying disconnected tools, ticketing handoffs, and client follow-ups into single-screen calm software.',
    track: 'product',
    accentHex: '#818CF8',
    accentNum: 0x818cf8,
    rimNum: 0x38bdf8,
    outfitNum: 0x1f2136
  },
  {
    id: 'founder',
    role: 'Founder',
    badge: 'Consumer GTM & Unit Economics',
    summary: 'Structuring storefront conversion paths, marketplace margins, and lean budgets built for real P&L.',
    track: 'product',
    accentHex: '#F59E0B',
    accentNum: 0xf59e0b,
    rimNum: 0x10b981,
    outfitNum: 0x27231a
  },
  {
    id: 'navigator',
    role: 'Navigator',
    badge: 'Certified PM · Buyer Discovery',
    summary: 'Diagnosing product-market friction early so teams build compounding value instead of guesswork.',
    track: 'product',
    accentHex: '#34D399',
    accentNum: 0x34d399,
    rimNum: 0xa78bfa,
    outfitNum: 0x162621
  }
];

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
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xc58962,
      roughness: 0.42,
      metalness: 0.06
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf6c667,
      metalness: 0.85,
      roughness: 0.18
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

    [-0.18, 0.18].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.34, 8, 16), outfitMat);
      leg.position.set(x, 0.3, 0);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.38), chromeMat);
      shoe.position.set(x, 0.06, 0.05);
      characterRig.add(leg, shoe);
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.27, 0.74, 28), outfitMat);
    torso.position.y = 0.92;
    const chestAccent = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.07), auraMat);
    chestAccent.position.set(0, 0.92, 0.26);
    characterRig.add(torso, chestAccent);

    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.4, 8, 14), outfitMat);
    leftArm.position.set(-0.4, 0.93, 0.04);
    leftArm.rotation.z = 0.22;
    characterRig.add(leftArm);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.4, 1.18, 0.04);
    const rightArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.4, 8, 14), outfitMat);
    rightArmMesh.position.set(0.08, -0.2, 0.18);
    rightArmMesh.rotation.z = -0.45;
    rightArmMesh.rotation.x = -0.7;
    rightArmGroup.add(rightArmMesh);
    characterRig.add(rightArmGroup);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.65, 0);
    characterRig.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 32), skinMat);
    const baseHairMat = new THREE.MeshStandardMaterial({ color: 0x1b1c22, roughness: 0.6 });
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.425, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
      baseHairMat
    );
    hair.rotation.x = -0.25;
    hair.position.set(0, 0.04, -0.04);
    headGroup.add(head, hair);

    [-0.135, 0.135].forEach((gx) => {
      const glass = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 10, 24), chromeMat);
      glass.position.set(gx, 0.04, 0.41);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 12), baseHairMat);
      eye.position.set(gx, 0.04, 0.385);
      headGroup.add(glass, eye);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.016), chromeMat);
    bridge.position.set(0, 0.05, 0.41);
    headGroup.add(bridge);

    const personaHeadGroups = [];
    const personaHandGroups = [];

    // 0: ARTIST (Beret + Palette & Brush)
    const artistHead = new THREE.Group();
    const beret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.38, 0.16, 28),
      new THREE.MeshStandardMaterial({ color: 0xff5d3a, roughness: 0.5 })
    );
    beret.position.set(0.06, 0.38, -0.02);
    beret.rotation.z = -0.22;
    const beretStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x111114 })
    );
    beretStem.position.set(0.08, 0.48, -0.02);
    artistHead.add(beret, beretStem);

    const artistHand = new THREE.Group();
    const paletteBoard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.45 })
    );
    paletteBoard.position.set(0.18, -0.34, 0.46);
    paletteBoard.rotation.x = 0.65;
    artistHand.add(paletteBoard);
    [
      [0xff5d3a, -0.14, 0.08],
      [0x34d399, 0.02, 0.14],
      [0x3b82f6, 0.15, 0.04],
      [0xfbbf24, -0.06, -0.12]
    ].forEach(([col, dx, dz]) => {
      const dab = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 12, 12),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 })
      );
      dab.position.set(0.18 + dx, -0.31, 0.46 + dz);
      artistHand.add(dab);
    });
    const brushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.56, 12), goldMat);
    brushHandle.position.set(0.26, -0.18, 0.52);
    brushHandle.rotation.z = -0.5;
    brushHandle.rotation.x = 0.3;
    artistHand.add(brushHandle);
    headGroup.add(artistHead);
    rightArmGroup.add(artistHand);
    personaHeadGroups.push(artistHead);
    personaHandGroups.push(artistHand);

    // 1: MARKETER (Campaign Cap + 3/4 Megaphone & Growth Bars)
    const marketerHead = new THREE.Group();
    const capCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.38 })
    );
    capCrown.position.set(0, 0.14, 0);
    const capBrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.04, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x111114 })
    );
    capBrim.position.set(0, 0.18, 0.38);
    capBrim.rotation.x = 0.12;
    const capEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), goldMat);
    capEmblem.rotation.x = Math.PI / 2;
    capEmblem.position.set(0, 0.3, 0.39);
    marketerHead.add(capCrown, capBrim, capEmblem);

    const marketerHand = new THREE.Group();
    const megaphoneGroup = new THREE.Group();
    const hornCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.05, 0.36, 24),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.32, metalness: 0.25 })
    );
    hornCone.rotation.z = -Math.PI / 2;
    const hornRim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 12, 24), chromeMat);
    hornRim.rotation.y = Math.PI / 2;
    hornRim.position.x = 0.18;
    const hornHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 12), goldMat);
    hornHandle.position.set(-0.04, -0.13, 0);
    megaphoneGroup.add(hornCone, hornRim, hornHandle);
    megaphoneGroup.position.set(0.24, -0.18, 0.48);
    megaphoneGroup.rotation.set(0.16, -0.45, 0.26);

    const growthBarMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.25
    });
    const growthBarsGroup = new THREE.Group();
    [0.11, 0.19, 0.28].forEach((h, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, h, 0.055), growthBarMat);
      bar.position.set((i - 1) * 0.075, h / 2 - 0.1, 0);
      growthBarsGroup.add(bar);
    });
    growthBarsGroup.position.set(-0.04, -0.14, 0.47);
    growthBarsGroup.rotation.y = -0.22;

    marketerHand.add(megaphoneGroup, growthBarsGroup);
    headGroup.add(marketerHead);
    rightArmGroup.add(marketerHand);
    personaHeadGroups.push(marketerHead);
    personaHandGroups.push(marketerHand);

    // 2: ENGINEER (Studio Headphones + Glowing Laptop)
    const engineerHead = new THREE.Group();
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.045, 12, 32, Math.PI),
      chromeMat
    );
    band.position.set(0, 0.14, 0);
    engineerHead.add(band);
    [-0.44, 0.44].forEach((hx) => {
      const earCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.11, 20),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x2548ff, emissiveIntensity: 0.35 })
      );
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 0.08, 0);
      engineerHead.add(earCup);
    });

    const engineerHand = new THREE.Group();
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), chromeMat);
    laptopBase.position.set(0.15, -0.36, 0.48);
    const laptopScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.32, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.6 })
    );
    laptopScreen.position.set(0.15, -0.2, 0.32);
    laptopScreen.rotation.x = -0.24;
    engineerHand.add(laptopBase, laptopScreen);
    headGroup.add(engineerHead);
    rightArmGroup.add(engineerHand);
    personaHeadGroups.push(engineerHead);
    personaHandGroups.push(engineerHand);

    // 3: ORCHESTRATOR (Comms Headset + Operations Board & Gear)
    const orchestratorHead = new THREE.Group();
    const opBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.03, 10, 28, Math.PI * 0.72),
      chromeMat
    );
    opBand.position.set(0, 0.13, 0);
    opBand.rotation.z = 0.4;
    const opCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.09, 18),
      new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x6366f1, emissiveIntensity: 0.45 })
    );
    opCup.rotation.z = Math.PI / 2;
    opCup.position.set(-0.43, 0.06, 0);
    const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8), chromeMat);
    micBoom.position.set(-0.34, -0.04, 0.19);
    micBoom.rotation.x = Math.PI * 0.42;
    micBoom.rotation.z = -0.35;
    orchestratorHead.add(opBand, opCup, micBoom);

    const orchestratorHand = new THREE.Group();
    const clipboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.48, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e2030, roughness: 0.35 })
    );
    clipboard.position.set(0.16, -0.22, 0.48);
    clipboard.rotation.y = -0.25;
    orchestratorHand.add(clipboard);
    [0.06, -0.05, -0.16].forEach((ry) => {
      const statusPill = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.055, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x818cf8, emissiveIntensity: 0.4 })
      );
      statusPill.position.set(0.16, -0.22 + ry, 0.5);
      statusPill.rotation.y = -0.25;
      orchestratorHand.add(statusPill);
    });
    const opsGear = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16), goldMat);
    opsGear.position.set(0.34, -0.02, 0.54);
    orchestratorHand.add(opsGear);
    headGroup.add(orchestratorHead);
    rightArmGroup.add(orchestratorHand);
    personaHeadGroups.push(orchestratorHead);
    personaHandGroups.push(orchestratorHand);

    // 4: FOUNDER (Gold Crest + Revenue Pillars Pad)
    const founderHead = new THREE.Group();
    const hairCrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.24), goldMat);
    hairCrest.position.set(0.08, 0.42, 0.1);
    hairCrest.rotation.z = -0.18;
    founderHead.add(hairCrest);

    const founderHand = new THREE.Group();
    const padFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.46, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.3 })
    );
    padFrame.position.set(0.16, -0.22, 0.48);
    padFrame.rotation.y = -0.28;
    founderHand.add(padFrame);
    [0.14, 0.24, 0.36].forEach((bh, idx) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, bh, 0.05),
        new THREE.MeshStandardMaterial({
          color: idx === 2 ? 0x10b981 : 0xf59e0b,
          emissive: idx === 2 ? 0x10b981 : 0xf59e0b,
          emissiveIntensity: 0.35
        })
      );
      bar.position.set(0.08 + idx * 0.08, -0.38 + bh * 0.5, 0.52);
      bar.rotation.y = -0.28;
      founderHand.add(bar);
    });
    headGroup.add(founderHead);
    rightArmGroup.add(founderHand);
    personaHeadGroups.push(founderHead);
    personaHandGroups.push(founderHand);

    // 5: NAVIGATOR (Emerald Halo Crown + Crystal Compass Prism)
    const navigatorHead = new THREE.Group();
    const haloCrown = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.025, 14, 48),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 0.65 })
    );
    haloCrown.rotation.x = Math.PI * 0.48;
    haloCrown.position.set(0, 0.52, 0);
    navigatorHead.add(haloCrown);

    const navigatorHand = new THREE.Group();
    const crystalOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.5,
        metalness: 0.75,
        roughness: 0.1
      })
    );
    crystalOrb.position.set(0.18, -0.18, 0.5);
    const crystalOrbit = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 12, 42), goldMat);
    crystalOrbit.position.set(0.18, -0.18, 0.5);
    crystalOrbit.rotation.x = 1.1;
    navigatorHand.add(crystalOrb, crystalOrbit);
    headGroup.add(navigatorHead);
    rightArmGroup.add(navigatorHand);
    personaHeadGroups.push(navigatorHead);
    personaHandGroups.push(navigatorHand);

    const applyVisualPersona = (idx) => {
      activeVisualIdxRef.current = idx;
      const p = HERO_PERSONAS_V34[idx] || HERO_PERSONAS_V34[0];
      personaHeadGroups.forEach((grp, i) => {
        grp.visible = i === idx;
      });
      personaHandGroups.forEach((grp, i) => {
        grp.visible = i === idx;
      });
      outfitMat.color.setHex(p.outfitNum);
      auraMat.color.setHex(p.accentNum);
      auraMat.emissive.setHex(p.accentNum);
      rimLight.color.setHex(p.accentNum);
      accentSpot.color.setHex(p.rimNum);
      swirlRingMat.color.setHex(p.accentNum);
    };

    applyVisualPersonaRef.current = applyVisualPersona;
    applyVisualPersona(activeVisualIdxRef.current);

    const orbiters = [0, 1, 2].map((i) => {
      const mesh = new THREE.Mesh(
        i === 0
          ? new THREE.OctahedronGeometry(0.14)
          : i === 1
            ? new THREE.TorusGeometry(0.11, 0.035, 10, 24)
            : new THREE.BoxGeometry(0.16, 0.16, 0.16),
        i === 1 ? goldMat : auraMat
      );
      worldGroup.add(mesh);
      return mesh;
    });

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

    let animId;
    let prevNow = performance.now();
    const startMs = prevNow;

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.002, (now - prevNow) / 1000));
      prevNow = now;
      const t = (now - startMs) / 1000;

      if (!liteMode) {
        worldGroup.rotation.y += (pointer.x * 0.28 - worldGroup.rotation.y) * 0.06;
        worldGroup.rotation.x += (-pointer.y * 0.1 - worldGroup.rotation.x) * 0.06;
        headGroup.rotation.y += (pointer.x * 0.35 - headGroup.rotation.y) * 0.1;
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

      crystalOrb.rotation.y = t * 1.2;
      crystalOrbit.rotation.z = t * 1.6;
      opsGear.rotation.z = t * 1.4;
      orbiters.forEach((m, idx) => {
        const ang = t * 0.65 + (idx * Math.PI * 2) / 3;
        m.position.set(
          Math.cos(ang) * 1.68,
          0.95 + Math.sin(t * 1.8 + idx) * 0.22,
          Math.sin(ang) * 0.85
        );
        m.rotation.x = t * 0.7;
        m.rotation.y = t * 0.9;
      });

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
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
        <p className="font-instrument text-3xl text-white">{activePersona.role}</p>
        <p className="font-mono text-xs text-white/60 mt-1">{activePersona.badge}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[490px] flex items-center justify-center">
      <div
        className="absolute inset-8 rounded-full blur-[90px] opacity-25 pointer-events-none transition-colors duration-500"
        style={{ backgroundColor: activePersona.accentHex }}
      />

      <div ref={mountRef} className="w-full h-full cursor-pointer relative z-10" />

      <button
        type="button"
        onClick={onCycleNext}
        className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white hover:text-black backdrop-blur-md border border-white/20 text-[11px] font-mono text-white flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
      >
        <RotateCw className="w-3.5 h-3.5" />
        <span>Tap to Swirl Identity</span>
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

      targetSpinUnitsRef.current = progress * (HERO_PERSONAS_V34.length - 1);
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
        <div className="max-w-7xl mx-auto px-5 sm:px-10 py-3.5 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="w-7 h-7 rounded-full bg-white text-black font-mono text-xs font-bold flex items-center justify-center group-hover:scale-105 transition-transform">
              PJ
            </span>
            <div className="leading-tight">
              <span className="font-inter text-xs font-semibold tracking-wider uppercase block">
                {v34Profile.name}
              </span>
              <span className="font-mono text-[10px] text-white/45 hidden sm:block">
                Mumbai · {liveTime} IST
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 font-mono text-[11px] uppercase tracking-wider text-white/60">
            <a href="#avatars" className="hover:text-white transition-colors">Roles</a>
            <a href="#manifesto" className="hover:text-white transition-colors">Story</a>
            <a href="#atelier-envelope" className="hover:text-white transition-colors">Shoots</a>
            <a href="#work" className="hover:text-white transition-colors">Work</a>
            <a href="#services" className="hover:text-white transition-colors">Services</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              className="px-2.5 py-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-mono text-white/80 flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-white/50" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleLiteMode();
              }}
              className={`px-2.5 py-1.5 rounded-full border text-[11px] font-mono flex items-center gap-1 cursor-pointer transition-colors ${
                liteMode
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-white/15 bg-white/5 hover:bg-white/10 text-white/70'
              }`}
              title="Toggle Reduced Motion"
            >
              <Accessibility className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{liteMode ? 'Reduced Motion' : 'Motion'}</span>
            </button>

            <a
              href="#project"
              onClick={() => soundEngine.playClick()}
              className="px-3.5 py-1.5 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-[11px] font-bold transition-colors"
            >
              Start →
            </a>
          </div>
        </div>
      </header>

      {/* Beat 1: Classic Iconic Opener */}
      <section id="top" className="max-w-5xl mx-auto px-5 sm:px-10 pt-10 sm:pt-16 pb-12 sm:pb-16 text-center flex flex-col items-center">
        <div className="flex items-center gap-2 mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-[11px] text-white/60 tracking-wide">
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
            <span className="absolute -bottom-6 left-0 font-mono text-[10px] text-[#2F80ED]">
              Vector · System
            </span>
          </div>
        </div>

        <h1 className="font-inter text-3xl sm:text-5xl xl:text-[54px] font-semibold tracking-[-0.03em] leading-[1.14] max-w-4xl mb-6">
          Turning business friction into that{' '}
          <span className="inline-block px-3 py-0.5 rounded-xl bg-gradient-to-r from-[#38BDF8] via-[#A78BFA] to-[#F472B6] text-black font-bold tracking-tight mx-1 shadow-lg">
            WOW
          </span>{' '}
          effect — built by a{' '}
          <span className="relative inline-block px-2.5 py-0.5 border border-[#2F80ED] mt-1 font-instrument italic font-normal text-white">
            problem-first builder.
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -top-1 -left-1"></span>
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -top-1 -right-1"></span>
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -bottom-1 -left-1"></span>
            <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -bottom-1 -right-1"></span>
          </span>
        </h1>

        <p className="text-sm sm:text-base text-white/70 max-w-2xl leading-relaxed mb-8">
          Engineering graduate, former startup co-founder, ex-HUL agency operator &amp; Certified Product Manager.
        </p>

        <a
          href="#avatars"
          onClick={() => soundEngine.playClick()}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55 hover:text-emerald-300 transition-colors"
        >
          <span>Scroll to explore lifecycle roles</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
      </section>

      {/* Beat 2: Swirl-Morph 3D Stage (Zero pills, zero floating head badge, crisp non-text step dots) */}
      <section
        ref={avatarRunwayRef}
        id="avatars"
        className={`relative border-t border-white/10 overflow-x-clip ${
          liteMode ? 'py-12' : 'min-h-[300vh]'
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
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45 block mb-2">
                  ONE BUILDER ACROSS EVERY LIFECYCLE STAGE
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
                  className="font-mono text-[11px] font-semibold mt-1 block"
                  style={{ color: activePersona.accentHex }}
                >
                  {activePersona.badge}
                </span>
              </div>

              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-md">
                {activePersona.summary}
              </p>

              {/* Tiny non-text step indicator dots (clickable without visual labels) */}
              <div
                className="flex items-center justify-center lg:justify-start gap-2 pt-1"
                role="tablist"
                aria-label="Role step indicator"
              >
                {HERO_PERSONAS_V34.map((p, idx) => {
                  const isSel = idx === personaIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={isSel}
                      aria-label={p.role}
                      onClick={() => selectPersona(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        isSel ? 'w-6' : 'w-1.5 bg-white/25 hover:bg-white/55'
                      }`}
                      style={isSel ? { backgroundColor: activePersona.accentHex } : undefined}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
