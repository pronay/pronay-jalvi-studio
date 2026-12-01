import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, Sparkles, ArrowDown, Accessibility, Hand } from 'lucide-react';
import { v3Profile } from '../data/v3Data';
import { soundEngine } from '../../v2/utils/soundEngine';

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

// Tile 3 Three.js Chrome Mini-Pronay & Iridescent Glass Orbiting Stage
function ChromeMiniMeStage({ liteMode, activeTrack, onSelectTrack }) {
  const mountRef = useRef(null);
  const waveTimeRef = useRef(0);
  const trackRef = useRef(activeTrack);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    trackRef.current = activeTrack;
    waveTimeRef.current = performance.now();
  }, [activeTrack]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    const w = container.clientWidth || 320;
    const h = container.clientHeight || 300;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
    camera.position.set(0, 1.5, 6.2);
    camera.lookAt(0, 0.65, 0);

    // High-contrast studio lighting + soft backlight disc so Mini-Pronay pops against #050506 void
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.5);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const backSpot = new THREE.PointLight(0xffffff, 3.2, 12);
    backSpot.position.set(0, 2.1, -2.5);
    scene.add(backSpot);

    const blueRim = new THREE.PointLight(0x3b82f6, 5.0, 14);
    blueRim.position.set(-4, 2.5, 2.5);
    scene.add(blueRim);

    const coralRim = new THREE.PointLight(0xff5d3a, 4.2, 14);
    coralRim.position.set(4, 1.2, -2);
    scene.add(coralRim);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Subtle Studio Pedestal Glow Halo behind figurine
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(1.75, 48),
      new THREE.MeshBasicMaterial({ color: 0x1a2138, transparent: true, opacity: 0.55 })
    );
    halo.position.set(0, 1.05, -1.6);
    worldGroup.add(halo);

    // Liquid-Chrome Ring Platform
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf3f4f6,
      metalness: 0.92,
      roughness: 0.1
    });
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x323644,
      metalness: 0.35,
      roughness: 0.35
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xc2855c,
      roughness: 0.42,
      metalness: 0.08
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf5c469,
      metalness: 0.85,
      roughness: 0.18
    });

    const chromeRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 24, 72), chromeMat);
    chromeRing.rotation.x = Math.PI * 0.44;
    chromeRing.position.y = 0.02;
    worldGroup.add(chromeRing);

    const discBase = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.12, 48), obsidianMat);
    discBase.position.y = -0.06;
    worldGroup.add(discBase);

    // Stylized Sculptural Mini-Pronay (Sleek Chrome & Obsidian Edition)
    const miniMe = new THREE.Group();
    worldGroup.add(miniMe);

    // Legs & sneakers
    [-0.17, 0.17].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.3, 8, 16), obsidianMat);
      leg.position.set(x, 0.28, 0);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), chromeMat);
      shoe.position.set(x, 0.06, 0.05);
      miniMe.add(leg, shoe);
    });

    // Jacket Torso + Gold Collar accent
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.68, 28), obsidianMat);
    torso.position.y = 0.86;
    const frontTee = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.06), chromeMat);
    frontTee.position.set(0, 0.86, 0.24);
    miniMe.add(torso, frontTee);

    // Arms (Right holding iridescent stylus spark)
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 8, 14), obsidianMat);
    leftArm.position.set(-0.37, 0.86, 0);
    leftArm.rotation.z = 0.2;
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.37, 1.12, 0);
    const rightArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 8, 14), obsidianMat);
    rightArmMesh.position.set(0.08, -0.18, 0.12);
    rightArmMesh.rotation.z = -0.55;
    rightArmMesh.rotation.x = -0.45;
    const sparkCube = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), goldMat);
    sparkCube.position.set(0.26, -0.32, 0.28);
    rightArmPivot.add(rightArmMesh, sparkCube);
    miniMe.add(leftArm, rightArmPivot);

    // Head + Glasses + Textured dark crown hair
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.54, 0);
    miniMe.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), skinMat);
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.405, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
      obsidianMat
    );
    hair.rotation.x = -0.26;
    hair.position.set(0, 0.04, -0.04);
    const hairTuft = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), obsidianMat);
    hairTuft.scale.set(1.3, 0.7, 1);
    hairTuft.position.set(0.04, 0.36, 0.08);
    headGroup.add(head, hair, hairTuft);

    [-0.125, 0.125].forEach((gx) => {
      const glass = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 10, 24), chromeMat);
      glass.position.set(gx, 0.04, 0.39);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), obsidianMat);
      eye.position.set(gx, 0.04, 0.365);
      headGroup.add(glass, eye);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 0.015), chromeMat);
    bridge.position.set(0, 0.05, 0.39);
    headGroup.add(bridge);

    // 3 Orbiting Liquid-Chrome / Neon Totems
    const totems = [
      { id: 'brand', color: 0xff5d3a, angle: 0, geo: new THREE.BoxGeometry(0.32, 0.24, 0.18) },
      { id: 'web', color: 0x10b981, angle: (Math.PI * 2) / 3, geo: new THREE.TorusKnotGeometry(0.15, 0.05, 48, 12) },
      { id: 'product', color: 0x3b82f6, angle: (Math.PI * 4) / 3, geo: new THREE.OctahedronGeometry(0.2) }
    ];
    const totemMeshes = totems.map((cfg) => {
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        metalness: 0.75,
        roughness: 0.18,
        emissive: cfg.color,
        emissiveIntensity: 0.28
      });
      const m = new THREE.Mesh(cfg.geo, mat);
      m.userData = { trackId: cfg.id };
      worldGroup.add(m);
      return { cfg, mesh: m };
    });

    const pointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();

    const onMove = (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };

    const onClick = (e) => {
      onMove(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(worldGroup.children, true);
      const trackHit = hits.find((h) => h.object.userData?.trackId);
      if (trackHit) {
        soundEngine.playCoin();
        onSelectTrack(trackHit.object.userData.trackId);
      } else {
        soundEngine.playWave();
        waveTimeRef.current = performance.now();
      }
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('click', onClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      }
    });
    resizeObserver.observe(container);

    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const sinceWave = (performance.now() - waveTimeRef.current) / 1000;
      const waving = sinceWave < 1.1;

      if (!liteMode) {
        worldGroup.rotation.y += (pointer.x * 0.35 - worldGroup.rotation.y) * 0.07;
        worldGroup.rotation.x += (-pointer.y * 0.12 - worldGroup.rotation.x) * 0.07;
        headGroup.rotation.y += (pointer.x * 0.42 - headGroup.rotation.y) * 0.1;
        headGroup.rotation.x += (-pointer.y * 0.2 - headGroup.rotation.x) * 0.1;
        miniMe.position.y = Math.sin(t * 2.1) * 0.03 + (waving ? Math.abs(Math.sin(sinceWave * Math.PI * 3)) * 0.2 : 0);
        rightArmPivot.rotation.z = waving ? Math.sin(sinceWave * 16) * 0.45 + 0.35 : Math.sin(t * 2.4) * 0.08;
        chromeRing.rotation.z = t * 0.25;
      }

      totemMeshes.forEach(({ cfg, mesh }, idx) => {
        const isCurrent = cfg.id === trackRef.current;
        const angle = cfg.angle + (liteMode ? 0 : t * 0.55);
        const radius = isCurrent ? 1.55 : 1.75;
        mesh.position.set(
          Math.cos(angle) * radius,
          (isCurrent ? 1.52 : 1.1) + Math.sin(t * 2.2 + idx) * 0.08,
          Math.sin(angle) * (radius * 0.55)
        );
        mesh.scale.setScalar(isCurrent ? 1.3 : 0.9);
        mesh.rotation.x = t * 0.6;
        mesh.rotation.y = t * 0.8;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('click', onClick);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [liteMode, onSelectTrack]);

  if (failed) {
    return (
      <div className="h-[260px] rounded-2xl border border-white/15 bg-white/5 flex items-center justify-center text-white/70 font-mono text-xs">
        3D Mini-Pronay Stage
      </div>
    );
  }

  return (
    <div className="relative w-full h-[270px] sm:h-[310px] rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-transparent overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-pointer" />
      <button
        type="button"
        onClick={() => {
          soundEngine.playWave();
          waveTimeRef.current = performance.now();
        }}
        className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-[11px] font-mono text-white flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <Hand className="w-3.5 h-3.5 text-amber-300" />
        <span>Click Mini-Me</span>
      </button>
      <span className="absolute top-3 left-3 font-mono text-[10px] tracking-widest uppercase text-white/50">
        Three.js · Interactive 3D
      </span>
    </div>
  );
}

export default function HeroStageV3({
  soundEnabled,
  onToggleSound,
  liteMode,
  onToggleLiteMode,
  activeTrack,
  onSelectTrack,
  liveTime
}) {
  const [bezierOffset, setBezierOffset] = useState({ x: 0, y: 0 });

  return (
    <section className="relative bg-[#050506] text-white min-h-screen flex flex-col justify-between overflow-hidden">
      
      {/* Top Floating Micro Header (Inspired by wowww & aprilleihuanani) */}
      <header className="sticky top-0 z-50 bg-[#050506]/85 backdrop-blur-md border-b border-white/10">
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
            <a href="#manifesto" className="hover:text-white transition-colors">Story</a>
            <a href="#work" className="hover:text-white transition-colors">Work</a>
            <a href="#chessboard" className="hover:text-white transition-colors">Experience</a>
            <a href="#services" className="hover:text-white transition-colors">Services</a>
            <a href="#project" className="hover:text-white transition-colors">Contact</a>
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

      {/* Main Hero Canvas Stage */}
      <div id="top" className="max-w-7xl mx-auto px-5 sm:px-10 py-10 sm:py-14 w-full flex-1 flex flex-col justify-center">
        
        {/* Top Ambient Status */}
        <div className="flex items-center justify-center sm:justify-start gap-2 mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-mono text-[11px] text-white/60 tracking-wide">
            {v3Profile.availability}
          </span>
        </div>

        {/* Center Triptych (Inspired by wowww.art WWW Craft Showcase + Mini-Pronay 3D) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center mb-10">
          
          {/* Left 7 Cols: P (Shader Pixel Mosaic) + J (Figma Vector Nodes) + Headline */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start">
            <div className="flex items-center justify-center lg:justify-start gap-4 sm:gap-6 mb-8">
              {/* 1. Shader Pixel Mosaic "P" */}
              <div className="w-32 h-36 sm:w-44 sm:h-48 shrink-0">
                <PixelMosaicP liteMode={liteMode} />
              </div>

              {/* 2. Interactive Figma Vector "J" with Live Blue Bounding Box & Anchor Handles */}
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
                className="relative w-32 h-36 sm:w-44 sm:h-48 p-2 border-2 border-[#2F80ED] cursor-pointer group shrink-0"
                title="Interactive vector glyph — move pointer"
              >
                {/* Corner Anchor Nodes */}
                <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -top-1.5 -left-1.5"></span>
                <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -top-1.5 -right-1.5"></span>
                <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -bottom-1.5 -left-1.5"></span>
                <span className="w-2.5 h-2.5 bg-white border-2 border-[#2F80ED] absolute -bottom-1.5 -right-1.5"></span>

                {/* Bold SVG "J" + Live Vector Bezier Handle + Cursor */}
                <svg viewBox="0 0 140 160" className="w-full h-full overflow-visible">
                  <path
                    d="M 86 14 L 116 14 L 116 106 C 116 140 84 150 62 146 C 36 142 24 122 24 100 L 52 96 C 52 110 60 118 72 118 C 82 118 86 112 86 98 Z"
                    fill="#FFFFFF"
                    stroke="#2F80ED"
                    strokeWidth="2.5"
                  />
                  {/* Vector Tangent Handle reactive to cursor */}
                  <line
                    x1="86"
                    y1="98"
                    x2={106 + bezierOffset.x}
                    y2={132 + bezierOffset.y}
                    stroke="#2F80ED"
                    strokeWidth="2"
                  />
                  <circle cx="86" cy="98" r="4" fill="#FFFFFF" stroke="#2F80ED" strokeWidth="2" />
                  <circle
                    cx={106 + bezierOffset.x}
                    cy={132 + bezierOffset.y}
                    r="4"
                    fill="#2F80ED"
                  />
                  {/* Pointer arrow badge */}
                  <g transform={`translate(${108 + bezierOffset.x}, ${134 + bezierOffset.y})`}>
                    <polygon points="0,0 0,16 4,12 10,12" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
                  </g>
                </svg>

                <span className="absolute -bottom-6 left-0 font-mono text-[10px] text-[#2F80ED]">
                  Vector · System
                </span>
              </div>
            </div>

            {/* Typographic Statement combining Inter + Instrument Serif + Blue Selection Box */}
            <h1 className="font-inter text-3xl sm:text-5xl xl:text-[54px] font-semibold tracking-[-0.03em] leading-[1.12] text-center lg:text-left mb-5">
              Turning business friction into that{' '}
              <span className="inline-block px-3 py-0.5 rounded-xl bg-gradient-to-r from-[#38BDF8] via-[#A78BFA] to-[#F472B6] text-black font-bold tracking-tight mx-1 shadow-lg">
                WOW
              </span>{' '}
              effect — built by a{' '}
              <span className="relative inline-block px-2 py-0.5 border border-[#2F80ED] mt-1 font-instrument italic font-normal text-white">
                problem-first builder.
                <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -top-1 -left-1"></span>
                <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -top-1 -right-1"></span>
                <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -bottom-1 -left-1"></span>
                <span className="w-1.5 h-1.5 bg-white border border-[#2F80ED] absolute -bottom-1 -right-1"></span>
              </span>
            </h1>

            <p className="text-sm sm:text-base text-white/65 max-w-xl text-center lg:text-left mb-7 leading-relaxed">
              Engineer by degree, startup co-founder, ex-HUL creative operator & Certified Product Manager. Pick what you need right now to adapt the experience below:
            </p>

            {/* Quick Track Filter Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              {[
                { id: 'brand', label: '01 · AI Fashion & Brand Shoots' },
                { id: 'web', label: '02 · Conversion Websites & 3D' },
                { id: 'product', label: '03 · Product & Ops Systems' }
              ].map((t) => {
                const isSel = activeTrack === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      onSelectTrack(t.id);
                    }}
                    className={`px-4 py-2 rounded-full font-mono text-xs transition-all cursor-pointer border ${
                      isSel
                        ? 'bg-white text-black border-white font-bold'
                        : 'bg-white/5 text-white/75 border-white/15 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Three.js Reflective Liquid Chrome + Mini-Pronay Stage */}
          <div className="lg:col-span-5 w-full">
            <ChromeMiniMeStage
              liteMode={liteMode}
              activeTrack={activeTrack}
              onSelectTrack={onSelectTrack}
            />
          </div>

        </div>

        {/* Bottom Scroll Cue */}
        <div className="flex items-center justify-between pt-6 border-t border-white/10 font-mono text-[11px] text-white/45">
          <span>Scroll to shift mediums ↓</span>
          <a
            href="#manifesto"
            onClick={() => soundEngine.playClick()}
            className="inline-flex items-center gap-1.5 text-white/70 hover:text-white transition-colors"
          >
            <span>VIEW THE GOODS</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
}
