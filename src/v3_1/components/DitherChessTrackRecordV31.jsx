import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { chessTrackRecord } from '../../v3/data/v3Data';
import { soundEngine } from '../../v2/utils/soundEngine';

// Ultra-crisp High-Definition 1-Bit Bayer Ordered Dithered 3D Chessboard
// Upgraded resolution, distinct sculpted chess piece silhouettes & rim separation so every piece is crystal clear on mobile & desktop.

export default function DitherChessTrackRecordV31({ liteMode }) {
  const mountRef = useRef(null);
  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const selectedIdRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    selectedIdRef.current = selectedPieceId;
  }, [selectedPieceId]);

  const activeEntry = chessTrackRecord.find((p) => p.id === selectedPieceId) || null;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setSize(w, h);
    renderer.setPixelRatio(dpr);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.className = 'w-full h-full v3-dither-pixel cursor-grab active:cursor-grabbing';

    // High-definition offscreen target (near 1:1 display pixels, fine micro-dithering!)
    const targetW = Math.floor(w * Math.min(dpr, 1.5));
    const targetH = Math.floor(h * Math.min(dpr, 1.5));
    const renderTarget = new THREE.WebGLRenderTarget(
      Math.max(360, targetW),
      Math.max(280, targetH),
      { minFilter: THREE.LinearFilter, magFilter: THREE.NearestFilter }
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09090b);

    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 40);
    const updateCamForWidth = (cw) => {
      const dist = cw < 480 ? 7.6 : 6.4;
      camera.position.set(dist * 0.9, dist * 0.85, dist * 0.9);
      camera.lookAt(0, 0.45, 0);
    };
    updateCamForWidth(w);

    // High-contrast 3-point lighting so chess pieces pop crisply over tiles
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(5, 9, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdfffea, 1.45);
    rimLight.position.set(-5, 5, -5);
    scene.add(rimLight);

    scene.add(new THREE.AmbientLight(0xffffff, 0.28));

    const boardRoot = new THREE.Group();
    scene.add(boardRoot);

    // 5x5 Balanced Board with soft radial fade into infinity
    const whiteTileMat = new THREE.MeshStandardMaterial({ color: 0xb8ddd0, roughness: 0.78 });
    const darkTileMat = new THREE.MeshStandardMaterial({ color: 0x161c1a, roughness: 0.9 });
    const tileGeo = new THREE.BoxGeometry(1.06, 0.12, 1.06);

    for (let x = -2; x <= 2; x += 1) {
      for (let z = -2; z <= 2; z += 1) {
        const isLight = (x + z + 10) % 2 === 0;
        const tile = new THREE.Mesh(tileGeo, isLight ? whiteTileMat : darkTileMat);
        tile.position.set(x * 1.1, -0.06, z * 1.1);
        boardRoot.add(tile);
      }
    }

    // Distinct bright alabaster-mint materials so pieces stand out sharply above tiles
    const pieceBrightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.12 });
    const pieceAltMat = new THREE.MeshStandardMaterial({ color: 0xdefff2, roughness: 0.3, metalness: 0.12 });

    const createPieceMesh = (type, id) => {
      const group = new THREE.Group();
      const mat = id === 'king' || id === 'queen' || id === 'rook' ? pieceBrightMat : pieceAltMat;

      // Wide chamfered base & waist for crisp readable profile
      const points = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.36, 0.0),
        new THREE.Vector2(0.34, 0.13),
        new THREE.Vector2(0.24, 0.22),
        new THREE.Vector2(0.15, 0.55),
        new THREE.Vector2(0.14, 0.85),
        new THREE.Vector2(0.24, 0.96),
        new THREE.Vector2(0.18, 1.06),
        new THREE.Vector2(0.0, 1.1)
      ];
      if (type === 'king') points[points.length - 1] = new THREE.Vector2(0.0, 1.42);
      if (type === 'queen') points[points.length - 1] = new THREE.Vector2(0.0, 1.28);

      const lathe = new THREE.Mesh(new THREE.LatheGeometry(points, 24), mat);
      group.add(lathe);

      if (type === 'king') {
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), mat);
        crossV.position.y = 1.54;
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), mat);
        crossH.position.y = 1.56;
        group.add(crossV, crossH);
      } else if (type === 'queen') {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), mat);
        orb.position.y = 1.34;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 10, 20), mat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 1.2;
        group.add(orb, ring);
      } else if (type === 'rook') {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.21, 0.24, 8), mat);
        crown.position.y = 1.12;
        group.add(crown);
      } else if (type === 'knight') {
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.34), mat);
        snout.position.set(0, 1.14, 0.1);
        snout.rotation.x = 0.25;
        group.add(snout);
      } else if (type === 'bishop') {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 16), mat);
        tip.position.y = 1.22;
        group.add(tip);
      } else {
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mat);
        top.position.y = 1.14;
        group.add(top);
      }

      group.scale.setScalar(1.16);
      const tagRecursive = (obj) => {
        obj.userData = { pieceId: id };
        obj.children.forEach(tagRecursive);
      };
      tagRecursive(group);
      return group;
    };

    // Spread pieces thoughtfully so none overlap visually
    const cleanCoords = {
      king: [0, 0],
      queen: [1.3, -1.2],
      rook: [-1.3, -1.2],
      bishop: [-1.3, 1.2],
      knight: [1.3, 1.2],
      pawn: [0, 1.65]
    };

    const pieceObjs = chessTrackRecord.map((item) => {
      const p = createPieceMesh(item.pieceType, item.id);
      const [cx, cz] = cleanCoords[item.id] || [0, 0];
      p.position.set(cx, 0, cz);
      boardRoot.add(p);
      return { item, mesh: p };
    });

    // Crisp High-Res 4x4 Bayer Ordered Dither Shader (consistent 1.38 CSS px dot pitch on all screens!)
    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const ditherMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: renderTarget.texture },
        uDitherRes: { value: new THREE.Vector2(w * 0.72, h * 0.72) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec2 uDitherRes;
        varying vec2 vUv;

        float bayer4x4(vec2 pos) {
          int x = int(mod(pos.x, 4.0));
          int y = int(mod(pos.y, 4.0));
          int idx = x + y * 4;
          if (idx == 0) return 0.0 / 16.0;
          if (idx == 1) return 8.0 / 16.0;
          if (idx == 2) return 2.0 / 16.0;
          if (idx == 3) return 10.0 / 16.0;
          if (idx == 4) return 12.0 / 16.0;
          if (idx == 5) return 4.0 / 16.0;
          if (idx == 6) return 14.0 / 16.0;
          if (idx == 7) return 6.0 / 16.0;
          if (idx == 8) return 3.0 / 16.0;
          if (idx == 9) return 11.0 / 16.0;
          if (idx == 10) return 1.0 / 16.0;
          if (idx == 11) return 9.0 / 16.0;
          if (idx == 12) return 15.0 / 16.0;
          if (idx == 13) return 7.0 / 16.0;
          if (idx == 14) return 13.0 / 16.0;
          return 5.0 / 16.0;
        }

        void main() {
          vec4 col = texture2D(tDiffuse, vUv);
          float luma = dot(col.rgb, vec3(0.299, 0.587, 0.114));
          // Subtle vignette so corners dissolve cleanly into dark pixels without muddying pieces
          float distFromCenter = length((vUv - 0.5) * vec2(1.15, 1.25));
          float vignettedLuma = clamp(luma - smoothstep(0.45, 0.92, distFromCenter) * 0.42, 0.0, 1.0);
          vec2 pix = floor(vUv * uDitherRes);
          float threshold = bayer4x4(pix);
          vec3 darkCol = vec3(0.047, 0.047, 0.055);
          vec3 mintCol = vec3(0.784, 1.0, 0.91);
          vec3 outCol = step(threshold, vignettedLuma) > 0.5 ? mintCol : darkCol;
          gl_FragColor = vec4(outCol, 1.0);
        }
      `
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ditherMat);
    postScene.add(quad);

    let draggingBoard = false;
    let pointerDownPos = { x: 0, y: 0 };
    let targetYaw = 0;
    const pointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();

    const onDown = (e) => {
      draggingBoard = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e) => {
      if (draggingBoard && !liteMode) {
        const dx = e.clientX - pointerDownPos.x;
        targetYaw += dx * 0.0065;
        pointerDownPos = { x: e.clientX, y: e.clientY };
      }
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };
    const onUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (draggingBoard && dist < 8) {
        const r = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(boardRoot.children, true);
        const hit = hits.find((h) => h.object.userData?.pieceId);
        if (hit) {
          soundEngine.playChessKnock();
          const pid = hit.object.userData.pieceId;
          setSelectedPieceId((curr) => (curr === pid ? null : pid));
        }
      }
      draggingBoard = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          updateCamForWidth(nw);
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
          const rw = Math.max(360, Math.floor(nw * Math.min(dpr, 1.5)));
          const rh = Math.max(280, Math.floor(nh * Math.min(dpr, 1.5)));
          renderTarget.setSize(rw, rh);
          ditherMat.uniforms.uDitherRes.value.set(nw * 0.72, nh * 0.72);
        }
      }
    });
    resizeObserver.observe(container);

    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      boardRoot.rotation.y += (targetYaw + (liteMode ? 0 : Math.sin(t * 0.25) * 0.14) - boardRoot.rotation.y) * 0.07;

      pieceObjs.forEach((pObj) => {
        const isSel = selectedIdRef.current === pObj.item.id;
        const targetRotZ = isSel ? Math.PI * 0.44 : 0;
        const targetY = isSel ? 0.24 : 0;
        pObj.mesh.rotation.z += (targetRotZ - pObj.mesh.rotation.z) * 0.12;
        pObj.mesh.position.y += (targetY - pObj.mesh.position.y) * 0.12;
      });

      renderer.setRenderTarget(renderTarget);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderTarget.dispose();
      ditherMat.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [liteMode]);

  return (
    <section id="chessboard" className="bg-[#0C0C0E] text-[#C8FFE8] border-y border-[#C8FFE8]/20 py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-10">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C8FFE8]/60 block mb-2">
              REAL TRACK RECORD · HD 1-BIT BAYER DITHERED 3D
            </span>
            <h2 className="font-instrument text-4xl sm:text-5xl font-normal tracking-tight text-[#C8FFE8]">
              Every move on the board.
            </h2>
            <p className="font-mono text-xs text-[#C8FFE8]/65 mt-2">
              Drag the chessboard or tap any piece/button to knock it over &amp; inspect that milestone.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {chessTrackRecord.map((piece) => {
              const isSel = selectedPieceId === piece.id;
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playChessKnock();
                    setSelectedPieceId((curr) => (curr === piece.id ? null : piece.id));
                  }}
                  className={`px-3 py-1.5 border font-mono text-xs transition-colors cursor-pointer ${
                    isSel
                      ? 'bg-[#C8FFE8] text-[#0C0C0E] border-[#C8FFE8] font-bold'
                      : 'bg-transparent text-[#C8FFE8]/80 border-[#C8FFE8]/35 hover:border-[#C8FFE8]'
                  }`}
                >
                  {piece.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 relative rounded-xl border border-[#C8FFE8]/25 overflow-hidden bg-[#0C0C0E]">
            {webglFailed ? (
              <div className="h-[360px] flex items-center justify-center font-mono text-xs text-[#C8FFE8]/70">
                Select any company button above to read the track record.
              </div>
            ) : (
              <div ref={mountRef} className="w-full h-[360px] sm:h-[450px]" />
            )}
            <div className="absolute bottom-3 left-3 right-3 pointer-events-none font-mono text-[10px] bg-[#0C0C0E]/90 px-3 py-1.5 border border-[#C8FFE8]/30 text-[#C8FFE8] truncate">
              {activeEntry ? `Knocked: ${activeEntry.title} · Tap piece to lift back up` : 'Drag canvas to rotate · Tap any 3D piece'}
            </div>
          </div>

          <div className="lg:col-span-5">
            {activeEntry ? (
              <div className="p-6 sm:p-8 border border-[#C8FFE8]/30 bg-[#0C0C0E] space-y-4">
                <div className="flex items-center justify-between border-b border-[#C8FFE8]/20 pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C8FFE8]/70">
                    {activeEntry.period}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playChessKnock();
                      setSelectedPieceId(null);
                    }}
                    className="font-mono text-[11px] underline text-[#C8FFE8] hover:opacity-75 cursor-pointer"
                  >
                    Lift piece ↑
                  </button>
                </div>

                <div>
                  <h3 className="font-instrument text-3xl sm:text-4xl text-[#C8FFE8] leading-tight">
                    {activeEntry.title}
                  </h3>
                  <p className="font-mono text-xs text-[#C8FFE8]/70 mt-1">
                    {activeEntry.company} · {activeEntry.subtitle}
                  </p>
                </div>

                <p className="font-serif text-base sm:text-lg text-[#C8FFE8]/90 leading-relaxed">
                  {activeEntry.summary}
                </p>

                <ul className="space-y-2 pt-3 border-t border-[#C8FFE8]/20 font-mono text-xs text-[#C8FFE8]/80">
                  {activeEntry.outcomes.map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#C8FFE8]">→</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="p-6 sm:p-8 border border-dashed border-[#C8FFE8]/30 space-y-4">
                <p className="font-instrument text-3xl text-[#C8FFE8]">
                  Tap any piece or label to inspect Pronay’s career moves.
                </p>
                <p className="font-serif text-base text-[#C8FFE8]/75 leading-relaxed">
                  Spanning technical troubleshooting at Cognizant, consumer brand founding at MONKe, 60+ weekly buyer interviews at Bhoomi Farms, short-film coordination, and 10+ HUL campaigns at OLIVER.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playChessKnock();
                    setSelectedPieceId('queen');
                  }}
                  className="px-4 py-2 border border-[#C8FFE8] bg-[#C8FFE8] text-[#0C0C0E] font-mono text-xs font-bold cursor-pointer hover:bg-transparent hover:text-[#C8FFE8] transition-colors"
                >
                  Inspect HUL @ OLIVER →
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
