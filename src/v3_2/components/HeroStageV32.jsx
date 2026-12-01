import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Volume2,
  VolumeX,
  ArrowDown,
  ArrowRight,
  Accessibility,
  RotateCw,
  Palette,
  Clapperboard,
  Code2,
  Headset,
  Rocket,
  Compass
} from 'lucide-react';
import { v3Profile } from '../../v3/data/v3Data';
import { PixelMosaicP } from '../../v3/components/HeroStageV3';
import { soundEngine } from '../../v2/utils/soundEngine';

export const HERO_PERSONAS = [
  {
    id: 'painter',
    num: '01',
    role: 'Painter',
    badge: 'Brand Visuals & AI Editorial',
    summary: 'Turning raw product samples into magazine-grade campaign visuals & aesthetic systems.',
    ctaLabel: 'Open 3D Shoot Gallery',
    targetId: 'atelier-envelope',
    track: 'brand',
    accentHex: '#FF5D3A',
    accentNum: 0xff5d3a,
    rimNum: 0xf5a623,
    outfitNum: 0x3a2321,
    Icon: Palette
  },
  {
    id: 'director',
    num: '02',
    role: 'Director',
    badge: '10+ HUL Campaigns & Short Films',
    summary: 'Pacing high-retention 9:16 video reels, product motion, and set storytelling.',
    ctaLabel: 'Watch Live Motion Proof',
    targetId: 'showcase-brand',
    track: 'brand',
    accentHex: '#F43F5E',
    accentNum: 0xf43f5e,
    rimNum: 0xfbbf24,
    outfitNum: 0x1c191d,
    Icon: Clapperboard
  },
  {
    id: 'engineer',
    num: '03',
    role: 'Engineer',
    badge: 'B.E. Engineering · 3D Web & Code',
    summary: 'Shipping interactive Three.js experiences, fast React apps, and conversion storefronts.',
    ctaLabel: 'Compare Live Websites',
    targetId: 'showcase-web',
    track: 'web',
    accentHex: '#38BDF8',
    accentNum: 0x38bdf8,
    rimNum: 0x2548ff,
    outfitNum: 0x1b2436,
    Icon: Code2
  },
  {
    id: 'operator',
    num: '04',
    role: 'Operator',
    badge: 'IT Workflows & Customer Loops',
    summary: 'Replacing buried WhatsApp, broken sheets, Gmail CC chaos & missed calls with 1 calm app.',
    ctaLabel: 'Test 4-App Ops Cockpit',
    targetId: 'showcase-ops',
    track: 'product',
    accentHex: '#818CF8',
    accentNum: 0x818cf8,
    rimNum: 0x38bdf8,
    outfitNum: 0x1f2136,
    Icon: Headset
  },
  {
    id: 'founder',
    num: '05',
    role: 'Founder',
    badge: 'Co-Founder @ MONKe · Revenue GTM',
    summary: 'Structuring storefront funnels, Amazon/Shopify unit economics & young-brand tiers.',
    ctaLabel: 'Explore Offerings & Tiers',
    targetId: 'services',
    track: 'product',
    accentHex: '#F59E0B',
    accentNum: 0xf59e0b,
    rimNum: 0x10b981,
    outfitNum: 0x27231a,
    Icon: Rocket
  },
  {
    id: 'visionary',
    num: '06',
    role: 'Visionary',
    badge: 'Certified PM · 60+ Buyer Calls/Wk',
    summary: 'Diagnosing product-market bottlenecks early to build compounding long-term brand equity.',
    ctaLabel: 'Inspect Case Principles',
    targetId: 'manifesto',
    track: 'product',
    accentHex: '#34D399',
    accentNum: 0x34d399,
    rimNum: 0xa78bfa,
    outfitNum: 0x162621,
    Icon: Compass
  }
];

function SwirlMorphAvatarStage({ personaIdx, liteMode, onCycleNext }) {
  const mountRef = useRef(null);
  const desiredIdxRef = useRef(personaIdx);
  const activeVisualIdxRef = useRef(personaIdx);
  const applyVisualPersonaRef = useRef(null);
  const spinStateRef = useRef({
    spinning: false,
    progress: 0,
    targetIdx: personaIdx,
    swapped: false
  });
  const [webglFailed, setWebglFailed] = useState(false);

  // Trigger 360-degree swirl transition when active persona index changes
  useEffect(() => {
    if (personaIdx === desiredIdxRef.current) return;
    desiredIdxRef.current = personaIdx;

    if (liteMode) {
      applyVisualPersonaRef.current?.(personaIdx);
      spinStateRef.current.spinning = false;
      return;
    }

    spinStateRef.current = {
      spinning: true,
      progress: 0,
      targetIdx: personaIdx,
      swapped: false
    };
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

    const rimLight = new THREE.PointLight(HERO_PERSONAS[0].accentNum, 5.8, 16);
    rimLight.position.set(-3.2, 2.4, 2.2);
    scene.add(rimLight);

    const accentSpot = new THREE.PointLight(HERO_PERSONAS[0].rimNum, 4.8, 16);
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
      color: HERO_PERSONAS[0].outfitNum,
      metalness: 0.3,
      roughness: 0.42
    });
    const auraMat = new THREE.MeshStandardMaterial({
      color: HERO_PERSONAS[0].accentNum,
      emissive: HERO_PERSONAS[0].accentNum,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.2
    });

    // Architectural Revolving Pedestal + Swirl Shockwave Ring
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
      color: HERO_PERSONAS[0].accentNum,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    });
    const swirlRing = new THREE.Mesh(new THREE.RingGeometry(1.48, 1.66, 64), swirlRingMat);
    swirlRing.rotation.x = -Math.PI * 0.48;
    swirlRing.position.y = 0.01;
    worldGroup.add(swirlRing);

    // Character Rig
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

    // ==========================================================
    // 6 LIFECYCLE PERSONA PROPS (Swapped Mid-Spin @ 180 deg!)
    // ==========================================================
    const personaHeadGroups = [];
    const personaHandGroups = [];

    // 0: PAINTER (Beret + Palette & Brush)
    const painterHead = new THREE.Group();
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
    painterHead.add(beret, beretStem);

    const painterHand = new THREE.Group();
    const paletteBoard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.45 })
    );
    paletteBoard.position.set(0.18, -0.34, 0.46);
    paletteBoard.rotation.x = 0.65;
    painterHand.add(paletteBoard);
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
      painterHand.add(dab);
    });
    const brushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.56, 12), goldMat);
    brushHandle.position.set(0.26, -0.18, 0.52);
    brushHandle.rotation.z = -0.5;
    brushHandle.rotation.x = 0.3;
    painterHand.add(brushHandle);
    headGroup.add(painterHead);
    rightArmGroup.add(painterHand);
    personaHeadGroups.push(painterHead);
    personaHandGroups.push(painterHand);

    // 1: DIRECTOR (Director Cap + Clapperboard & Lens)
    const directorHead = new THREE.Group();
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
    directorHead.add(capCrown, capBrim);

    const directorHand = new THREE.Group();
    const slateBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.34, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x16161b, roughness: 0.4 })
    );
    slateBody.position.set(0.16, -0.25, 0.48);
    slateBody.rotation.y = -0.35;
    const slateBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.07, 0.065),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.3 })
    );
    slateBar.position.set(0.16, -0.02, 0.48);
    slateBar.rotation.y = -0.35;
    slateBar.rotation.z = 0.24;
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.2, 20), chromeMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(-0.08, -0.28, 0.46);
    directorHand.add(slateBody, slateBar, lensBarrel);
    headGroup.add(directorHead);
    rightArmGroup.add(directorHand);
    personaHeadGroups.push(directorHead);
    personaHandGroups.push(directorHand);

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

    // 3: OPERATOR (Single-Ear Comms Headset + Glowing Operations Clipboard & Spinning Gear)
    const operatorHead = new THREE.Group();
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
    operatorHead.add(opBand, opCup, micBoom);

    const operatorHand = new THREE.Group();
    const clipboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.48, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e2030, roughness: 0.35 })
    );
    clipboard.position.set(0.16, -0.22, 0.48);
    clipboard.rotation.y = -0.25;
    operatorHand.add(clipboard);
    [0.06, -0.05, -0.16].forEach((ry) => {
      const statusPill = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.055, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x818cf8, emissiveIntensity: 0.4 })
      );
      statusPill.position.set(0.16, -0.22 + ry, 0.5);
      statusPill.rotation.y = -0.25;
      operatorHand.add(statusPill);
    });
    const opsGear = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16), goldMat);
    opsGear.position.set(0.34, -0.02, 0.54);
    operatorHand.add(opsGear);
    headGroup.add(operatorHead);
    rightArmGroup.add(operatorHand);
    personaHeadGroups.push(operatorHead);
    personaHandGroups.push(operatorHand);

    // 4: FOUNDER (Gold Crown-Pin Accent + Revenue Growth Pillars Pad)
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

    // 5: VISIONARY (Minimalist Emerald Halo Crown + Levitating Crystal Compass Prism)
    const visionaryHead = new THREE.Group();
    const haloCrown = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.025, 14, 48),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 0.65 })
    );
    haloCrown.rotation.x = Math.PI * 0.48;
    haloCrown.position.set(0, 0.52, 0);
    visionaryHead.add(haloCrown);

    const visionaryHand = new THREE.Group();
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
    visionaryHand.add(crystalOrb, crystalOrbit);
    headGroup.add(visionaryHead);
    rightArmGroup.add(visionaryHand);
    personaHeadGroups.push(visionaryHead);
    personaHandGroups.push(visionaryHand);

    const applyVisualPersona = (idx) => {
      activeVisualIdxRef.current = idx;
      const p = HERO_PERSONAS[idx] || HERO_PERSONAS[0];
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
      }

      const sp = spinStateRef.current;
      if (sp.spinning) {
        sp.progress = Math.min(1, sp.progress + dt * 1.9);
        const u = sp.progress;
        const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        characterRig.rotation.y = eased * Math.PI * 2;

        if (!sp.swapped && sp.progress >= 0.48) {
          sp.swapped = true;
          applyVisualPersona(sp.targetIdx);
        }

        const burst = Math.sin(u * Math.PI);
        swirlRing.scale.setScalar(1 + burst * 0.42);
        swirlRingMat.opacity = 0.22 + burst * 0.65;
        characterRig.scale.setScalar(1 - burst * 0.07);

        if (sp.progress >= 1) {
          sp.spinning = false;
          characterRig.rotation.y = 0;
          characterRig.scale.setScalar(1);
          swirlRing.scale.setScalar(1);
          swirlRingMat.opacity = 0.24;
        }
      } else {
        characterRig.rotation.y += (0 - characterRig.rotation.y) * 0.12;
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

  const activePersona = HERO_PERSONAS[personaIdx] || HERO_PERSONAS[0];

  if (webglFailed) {
    return (
      <div className="w-full h-[320px] sm:h-[400px] flex flex-col items-center justify-center text-center p-6 rounded-3xl border border-white/15 bg-white/[0.03]">
        <activePersona.Icon className="w-10 h-10 mb-3" style={{ color: activePersona.accentHex }} />
        <p className="font-instrument text-3xl text-white">{activePersona.role}</p>
        <p className="font-mono text-xs text-white/60 mt-1">{activePersona.badge}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[490px] flex items-center justify-center">
      {/* Radial Atmospheric Spotlight */}
      <div
        className="absolute inset-8 rounded-full blur-[90px] opacity-25 pointer-events-none transition-colors duration-500"
        style={{ backgroundColor: activePersona.accentHex }}
      />

      <div ref={mountRef} className="w-full h-full cursor-pointer relative z-10" />

      {/* Minimal Top Pill */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/10">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: activePersona.accentHex }}
        />
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/85 whitespace-nowrap">
          {activePersona.num} · THE {activePersona.role}
        </span>
      </div>

      {/* Tap to Swirl Pill */}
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

export default function HeroStageV32({
  soundEnabled,
  onToggleSound,
  liteMode,
  onToggleLiteMode,
  onSelectTrack,
  onNavigateSection,
  liveTime
}) {
  const avatarRunwayRef = useRef(null);
  const lastScrollBucketRef = useRef(0);
  const [personaIdx, setPersonaIdx] = useState(0);
  const [bezierOffset, setBezierOffset] = useState({ x: 0, y: 0 });

  const selectPersona = useCallback(
    (idx, withSound = true) => {
      const n = HERO_PERSONAS.length;
      const normalized = ((idx % n) + n) % n;
      if (withSound) soundEngine.playCoin();
      setPersonaIdx(normalized);
      onSelectTrack?.(HERO_PERSONAS[normalized].track);
    },
    [onSelectTrack]
  );

  // Scroll through Beat 2 (#avatars) to swirl-morph cleanly across all 6 lifecycle avatars
  useEffect(() => {
    if (liteMode) return;
    let rafId = null;

    const updatePersonaOnScroll = () => {
      rafId = null;
      const el = avatarRunwayRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolledInStage = Math.min(scrollable, Math.max(0, -rect.top));
      const progress = scrolledInStage / scrollable;

      const bucket = Math.min(
        HERO_PERSONAS.length - 1,
        Math.floor(progress * (HERO_PERSONAS.length - 0.01))
      );

      if (bucket !== lastScrollBucketRef.current) {
        lastScrollBucketRef.current = bucket;
        setPersonaIdx(bucket);
        onSelectTrack?.(HERO_PERSONAS[bucket].track);
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updatePersonaOnScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [liteMode, onSelectTrack]);

  const activePersona = HERO_PERSONAS[personaIdx] || HERO_PERSONAS[0];

  const handleCtaJump = () => {
    soundEngine.playCoin();
    if (onNavigateSection) {
      onNavigateSection(activePersona.targetId);
    } else {
      document.getElementById(activePersona.targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#050506] text-white">
      {/* Single-Row Top Header */}
      <header className="sticky top-0 z-40 bg-[#050506]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 py-3.5 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="w-7 h-7 rounded-full bg-white text-black font-mono text-xs font-bold flex items-center justify-center group-hover:scale-105 transition-transform">
              PJ
            </span>
            <div className="leading-tight">
              <span className="font-inter text-xs font-semibold tracking-wider uppercase block">
                {v3Profile.name}
              </span>
              <span className="font-mono text-[10px] text-white/45 hidden sm:block">
                Mumbai · {liveTime} IST
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 font-mono text-[11px] uppercase tracking-wider text-white/60">
            <a href="#avatars" className="hover:text-white transition-colors">6 Hats</a>
            <a href="#manifesto" className="hover:text-white transition-colors">Story</a>
            <a href="#atelier-envelope" className="hover:text-white transition-colors">3D Gallery</a>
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
              title="Toggle Accessibility / Reduce Motion Mode"
            >
              <Accessibility className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{liteMode ? 'Lite ON' : 'Motion'}</span>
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

      {/* ==========================================================
          BEAT 1: CLASSIC ICONIC OPENER (Screenshot 1 Flow!)
          P Mosaic + J Vector + "problem-first builder." + Description
          Cleanly omits "Pick what you need..." & dead track pills!
         ========================================================== */}
      <section id="top" className="max-w-5xl mx-auto px-5 sm:px-10 pt-10 sm:pt-16 pb-12 sm:pb-16 text-center flex flex-col items-center">
        <div className="flex items-center gap-2 mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-[11px] text-white/60 tracking-wide">
            {v3Profile.availability}
          </span>
        </div>

        {/* Iconic P (Pixel Shader) & J (Figma Vector) Pair */}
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
            title="Interactive vector glyph — move pointer"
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

        {/* Original High-Contrast Statement */}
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
          Engineer by degree, startup co-founder, ex-HUL creative operator &amp; Certified Product Manager.
        </p>

        <a
          href="#avatars"
          onClick={() => soundEngine.playClick()}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55 hover:text-emerald-300 transition-colors"
        >
          <span>Meet all 6 lifecycle hats below</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
      </section>

      {/* ==========================================================
          BEAT 2: IMMEDIATE OPEN 3D SWIRL-MORPH STAGE (6 LIFECYCLE HATS)
          Sticky compact runway (~155vh) so scrolling & clicking revolve avatars cleanly
         ========================================================== */}
      <section
        ref={avatarRunwayRef}
        id="avatars"
        className={`relative border-t border-white/10 overflow-x-clip ${
          liteMode ? 'py-12' : 'min-h-[155vh]'
        }`}
      >
        <div
          className={`${
            liteMode ? '' : 'sticky top-12 min-h-[calc(100vh-3rem)]'
          } max-w-6xl mx-auto px-5 sm:px-10 py-8 sm:py-12 flex flex-col justify-center`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            
            {/* 3D Revolving Morphing Mini-Pronay (Large open stage) */}
            <div className="lg:col-span-7 w-full">
              <SwirlMorphAvatarStage
                personaIdx={personaIdx}
                liteMode={liteMode}
                onCycleNext={() => selectPersona(personaIdx + 1)}
              />
            </div>

            {/* Clean Light Editorial Controls (No heavy boxed container!) */}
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

              {/* Balanced 3x2 / wrap Role Selector Pills */}
              <div className="grid grid-cols-3 gap-2 w-full max-w-md">
                {HERO_PERSONAS.map((p, idx) => {
                  const isSel = idx === personaIdx;
                  const Icon = p.Icon;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPersona(idx)}
                      className={`px-2.5 py-2 rounded-full font-mono text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                        isSel
                          ? 'bg-white text-black border-white font-bold shadow-md'
                          : 'bg-white/[0.04] text-white/70 border-white/15 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      <Icon
                        className="w-3 h-3 shrink-0"
                        style={{ color: isSel ? '#000000' : p.accentHex }}
                      />
                      <span className="truncate">{p.role}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCtaJump}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs font-bold text-black hover:brightness-110 transition-all cursor-pointer"
                style={{ backgroundColor: activePersona.accentHex }}
              >
                <span>{activePersona.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
