import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, Hand } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function MiniMeCanvas({ activeBracket, onSelectBracket, onWaveMiniMe }) {
  const mountRef = useRef(null);
  const activeBracketRef = useRef(activeBracket);
  const waveTriggerRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [bubbleText, setBubbleText] = useState('Click me or any 3D prop!');

  useEffect(() => {
    activeBracketRef.current = activeBracket;
    if (activeBracket === 'brand') {
      setBubbleText('Camera ready! Let’s turn raw shoots into magic.');
    } else if (activeBracket === 'web') {
      setBubbleText('Storefront locked! Fast, playable web builds.');
    } else if (activeBracket === 'product') {
      setBubbleText('Systems mode! Messy ops turned into calm software.');
    }
    waveTriggerRef.current = performance.now();
  }, [activeBracket]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 380;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 7.1);
    camera.lookAt(0, 0.65, 0);

    // Lighting tailored for warm editorial toy look
    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xe8dfd1, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.45);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bb8ff, 0.7);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const accentPointLight = new THREE.PointLight(0xff5d3a, 1.2, 8);
    accentPointLight.position.set(0, 2.2, 1.5);
    scene.add(accentPointLight);

    // World root for smooth mouse tilt
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Floating Studio Island Platform
    const stageGroup = new THREE.Group();
    worldGroup.add(stageGroup);

    const baseGeo = new THREE.CylinderGeometry(2.15, 2.28, 0.28, 48);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.55, metalness: 0.05 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.14;
    baseMesh.receiveShadow = true;
    stageGroup.add(baseMesh);

    const rimGeo = new THREE.TorusGeometry(2.22, 0.045, 16, 64);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.4 });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = -0.01;
    stageGroup.add(rimMesh);

    // Desk mat + tiny coffee cup on island
    const matGeo = new THREE.BoxGeometry(1.5, 0.04, 0.95);
    const matMat = new THREE.MeshStandardMaterial({ color: 0x242423, roughness: 0.7 });
    const deskMat = new THREE.Mesh(matGeo, matMat);
    deskMat.position.set(0, 0.02, 0.45);
    deskMat.receiveShadow = true;
    stageGroup.add(deskMat);

    // Espresso mug
    const mugGroup = new THREE.Group();
    const mugBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.12, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: 0xff5d3a, roughness: 0.35 })
    );
    mugBody.castShadow = true;
    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.08, 0.025, 10, 20, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xff5d3a, roughness: 0.35 })
    );
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.14, 0, 0);
    const coffeeTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.02, 20),
      new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.2 })
    );
    coffeeTop.position.y = 0.115;
    mugGroup.add(mugBody, mugHandle, coffeeTop);
    mugGroup.position.set(1.25, 0.12, 0.65);
    stageGroup.add(mugGroup);

    // 2. Stylized 3D "Mini-Pronay" Character ("Creative Founder Chic")
    const miniMeGroup = new THREE.Group();
    miniMeGroup.userData = { interactiveType: 'minime' };
    stageGroup.add(miniMeGroup);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc2855c, roughness: 0.48 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x19181a, roughness: 0.65 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.45, metalness: 0.1 });
    const teeMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.6 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x2a292b, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.35 });
    const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.6 });
    const stylusGlowMat = new THREE.MeshStandardMaterial({
      color: 0xf5a623,
      emissive: 0xf5a623,
      emissiveIntensity: 0.55,
      roughness: 0.2
    });

    // Helper to tag hierarchy for raycasting
    const tagMeshTree = (obj, data) => {
      obj.userData = { ...obj.userData, ...data };
      obj.children.forEach((c) => tagMeshTree(c, data));
    };

    // Legs & Sneakers
    [-0.19, 0.19].forEach((xPos) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.32, 8, 16), pantMat);
      leg.position.set(xPos, 0.36, 0);
      leg.castShadow = true;
      miniMeGroup.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.36), shoeMat);
      shoe.position.set(xPos, 0.11, 0.06);
      shoe.castShadow = true;
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.04, 0.375), shoeSoleMat);
      sole.position.set(xPos, 0.03, 0.06);
      miniMeGroup.add(shoe, sole);
    });

    // Torso: Cream Tee + Open Black Overshirt Jacket
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.96, 0);
    miniMeGroup.add(torsoGroup);

    const teeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.72, 24), teeMat);
    teeCore.castShadow = true;
    torsoGroup.add(teeCore);

    // Left/Right Bomber panels + Back
    const jacketBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.74, 0.24), jacketMat);
    jacketBack.position.set(0, 0.01, -0.09);
    jacketBack.castShadow = true;
    const jacketLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.36), jacketMat);
    jacketLeft.position.set(-0.22, 0, 0.03);
    const jacketRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.36), jacketMat);
    jacketRight.position.set(0.22, 0, 0.03);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 24, Math.PI * 1.25), jacketMat);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = -0.3;
    collar.position.set(0, 0.34, -0.02);
    torsoGroup.add(jacketBack, jacketLeft, jacketRight, collar);

    // Left Arm (resting)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.4, 0.24, 0);
    const leftSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.42, 8, 16), jacketMat);
    leftSleeve.position.set(0, -0.22, 0);
    leftSleeve.rotation.z = 0.16;
    leftSleeve.castShadow = true;
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), skinMat);
    leftHand.position.set(-0.06, -0.48, 0.04);
    leftArmGroup.add(leftSleeve, leftHand);
    torsoGroup.add(leftArmGroup);

    // Right Arm (holding glowing creative stylus + waves!)
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.4, 0.24, 0);
    const rightSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.42, 8, 16), jacketMat);
    rightSleeve.position.set(0.08, -0.1, 0.1);
    rightSleeve.rotation.z = -0.55;
    rightSleeve.rotation.x = -0.55;
    rightSleeve.castShadow = true;
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), skinMat);
    rightHand.position.set(0.24, -0.22, 0.24);
    const stylus = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.015, 0.48, 12), stylusGlowMat);
    stylus.position.set(0.28, -0.04, 0.32);
    stylus.rotation.z = -0.35;
    stylus.rotation.x = 0.25;
    rightArmGroup.add(rightSleeve, rightHand, stylus);
    torsoGroup.add(rightArmGroup);

    // Head Group (tracks mouse!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.66, 0);
    miniMeGroup.add(headGroup);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 32), skinMat);
    headSphere.castShadow = true;
    headGroup.add(headSphere);

    // Sculpted dark hair + top wave
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.445, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairBack.rotation.x = -0.28;
    hairBack.position.set(0, 0.04, -0.04);
    const hairTuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), hairMat);
    hairTuft1.scale.set(1.3, 0.75, 1.1);
    hairTuft1.position.set(-0.08, 0.39, 0.1);
    const hairTuft2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 18), hairMat);
    hairTuft2.scale.set(1.2, 0.7, 1.0);
    hairTuft2.position.set(0.14, 0.36, 0.08);
    headGroup.add(hairBack, hairTuft1, hairTuft2);

    // Light beard/stubble chin curve
    const beard = new THREE.Mesh(
      new THREE.SphereGeometry(0.425, 24, 20, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.55, Math.PI * 0.32),
      new THREE.MeshStandardMaterial({ color: 0x241e1d, roughness: 0.85 })
    );
    beard.rotation.y = Math.PI * 0.5;
    beard.position.set(0, -0.02, 0.015);
    headGroup.add(beard);

    // Smile arc
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.08, 0.016, 8, 16, Math.PI * 0.75),
      new THREE.MeshStandardMaterial({ color: 0x2b1712, roughness: 0.5 })
    );
    smile.rotation.z = Math.PI + 0.35;
    smile.position.set(0, -0.14, 0.39);
    headGroup.add(smile);

    // Eyes + Sleek Dark Glasses
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.25, metalness: 0.4 });
    [-0.14, 0.14].forEach((x) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 14), eyeMat);
      eye.position.set(x, 0.04, 0.395);
      const glint = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      glint.position.set(x + 0.012, 0.052, 0.426);
      const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 10, 24), glassMat);
      lensRim.position.set(x, 0.04, 0.425);
      headGroup.add(eye, glint, lensRim);
    });
    const glassesBridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.018), glassMat);
    glassesBridge.position.set(0, 0.055, 0.43);
    headGroup.add(glassesBridge);

    tagMeshTree(miniMeGroup, { interactiveType: 'minime' });

    // 3. Three Orbiting Clickable Capability Props
    const propsGroup = new THREE.Group();
    stageGroup.add(propsGroup);

    const propConfigs = [
      { id: 'brand', baseAngle: -Math.PI * 0.22, color: 0xff5d3a },
      { id: 'web', baseAngle: Math.PI * 0.5, color: 0x0e9f6e },
      { id: 'product', baseAngle: Math.PI * 1.15, color: 0x2548ff }
    ];

    const propObjects = {};

    // Prop 1: 3D Camera (Brand & AI Studio)
    const brandProp = new THREE.Group();
    const camBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.38, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xff5d3a, roughness: 0.35 })
    );
    const camLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.3, metalness: 0.5 })
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, 0, 0.24);
    const camGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.04, 20),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x22d3ee, emissiveIntensity: 0.45 })
    );
    camGlass.rotation.x = Math.PI / 2;
    camGlass.position.set(0, 0, 0.35);
    const camFlash = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.3 })
    );
    camFlash.position.set(-0.16, 0.23, 0);
    brandProp.add(camBody, camLens, camGlass, camFlash);
    tagMeshTree(brandProp, { interactiveType: 'prop', bracketId: 'brand' });
    propsGroup.add(brandProp);
    propObjects.brand = brandProp;

    // Prop 2: 3D Browser / Storefront Screen (Conversion Web)
    const webProp = new THREE.Group();
    const screenFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.46, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.35 })
    );
    const screenFace = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.38, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.4 })
    );
    screenFace.position.z = 0.045;
    const screenHero = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x0e9f6e, emissive: 0x0e9f6e, emissiveIntensity: 0.35 })
    );
    screenHero.position.set(0, 0.07, 0.065);
    const screenCardA = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.12, 0.025),
      new THREE.MeshStandardMaterial({ color: 0xf5a623 })
    );
    screenCardA.position.set(-0.13, -0.1, 0.062);
    const screenCardB = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.12, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x2548ff })
    );
    screenCardB.position.set(0.13, -0.1, 0.062);
    webProp.add(screenFrame, screenFace, screenHero, screenCardA, screenCardB);
    tagMeshTree(webProp, { interactiveType: 'prop', bracketId: 'web' });
    propsGroup.add(webProp);
    propObjects.web = webProp;

    // Prop 3: 3D Interconnected Workflow Blocks (Product & AI Ops)
    const prodProp = new THREE.Group();
    const cubeA = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.26, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x2548ff, roughness: 0.3 })
    );
    cubeA.position.set(-0.18, 0.12, 0);
    const cubeB = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.3 })
    );
    cubeB.position.set(0.2, -0.08, 0.06);
    const connector = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: 0x141413, roughness: 0.4 })
    );
    connector.rotation.z = Math.PI * 0.32;
    connector.position.set(0.01, 0.02, 0.03);
    const cubeTop = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12),
      new THREE.MeshStandardMaterial({ color: 0x0e9f6e, emissive: 0x0e9f6e, emissiveIntensity: 0.35 })
    );
    cubeTop.position.set(0.18, 0.24, -0.04);
    prodProp.add(cubeA, cubeB, connector, cubeTop);
    tagMeshTree(prodProp, { interactiveType: 'prop', bracketId: 'product' });
    propsGroup.add(prodProp);
    propObjects.product = prodProp;

    // Pointer + Raycasting state
    const pointer = new THREE.Vector2(0, 0);
    const targetTilt = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();

    const updatePointer = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      targetTilt.y = pointer.x * 0.28;
      targetTilt.x = -pointer.y * 0.12;
    };

    const handlePointerMove = (e) => {
      updatePointer(e.clientX, e.clientY);
      // Update cursor when hovering interactive objects
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(stageGroup.children, true);
      renderer.domElement.style.cursor = hits.some(h => h.object.userData?.interactiveType) ? 'pointer' : 'grab';
    };

    const handleClick = (e) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(stageGroup.children, true);
      if (hits.length > 0) {
        const hitObj = hits.find(h => h.object.userData?.interactiveType);
        if (hitObj) {
          const { interactiveType, bracketId } = hitObj.object.userData;
          if (interactiveType === 'prop' && bracketId) {
            soundEngine.playCoin();
            onSelectBracket(bracketId);
          } else if (interactiveType === 'minime') {
            soundEngine.playWave();
            waveTriggerRef.current = performance.now();
            setBubbleText('Hey! Glad you stopped by — tap a bracket to explore!');
            if (onWaveMiniMe) onWaveMiniMe();
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    // ResizeObserver keeps 3D crisp on viewport shifts
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const current = activeBracketRef.current;

      // Update accent light color by active bracket
      const activeCfg = propConfigs.find(c => c.id === current) || propConfigs[0];
      accentPointLight.color.lerp(new THREE.Color(activeCfg.color), 0.08);

      // Smooth pointer parallax on stage
      worldGroup.rotation.y += (targetTilt.y - worldGroup.rotation.y) * 0.07;
      worldGroup.rotation.x += (targetTilt.x - worldGroup.rotation.x) * 0.07;

      // Idle breathing & floating wave on Mini-Pronay
      const timeSinceWave = (performance.now() - waveTriggerRef.current) / 1000;
      const isWaving = timeSinceWave < 1.1;
      const waveBounce = isWaving ? Math.abs(Math.sin(timeSinceWave * Math.PI * 3)) * 0.22 : 0;

      miniMeGroup.position.y = Math.sin(t * 2) * 0.025 + waveBounce;
      headGroup.rotation.y += (pointer.x * 0.38 - headGroup.rotation.y) * 0.1;
      headGroup.rotation.x += (-pointer.y * 0.18 - headGroup.rotation.x) * 0.1;

      if (isWaving) {
        rightArmGroup.rotation.z = Math.sin(timeSinceWave * 16) * 0.42 + 0.35;
      } else {
        rightArmGroup.rotation.z += (Math.sin(t * 2.2) * 0.07 - rightArmGroup.rotation.z) * 0.1;
      }

      // Position & highlight the 3 orbiting 3D capability props
      propConfigs.forEach((cfg, idx) => {
        const mesh = propObjects[cfg.id];
        if (!mesh) return;
        const isSelected = cfg.id === current;
        const angle = cfg.baseAngle + Math.sin(t * 0.45 + idx) * 0.14;
        const radius = isSelected ? 1.48 : 1.72;
        const targetX = Math.cos(angle) * radius;
        const targetZ = Math.sin(angle) * (radius * 0.52) + (isSelected ? 0.45 : -0.15);
        const targetY = (isSelected ? 1.78 : 1.32) + Math.sin(t * 2.3 + idx * 1.4) * 0.09;
        const targetScale = isSelected ? 1.24 : 0.88;

        mesh.position.x += (targetX - mesh.position.x) * 0.08;
        mesh.position.y += (targetY - mesh.position.y) * 0.08;
        mesh.position.z += (targetZ - mesh.position.z) * 0.08;
        mesh.scale.setScalar(mesh.scale.x + (targetScale - mesh.scale.x) * 0.09);
        mesh.rotation.y = Math.sin(t * 1.1 + idx) * 0.45 + (isSelected ? 0.2 : 0);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [onSelectBracket, onWaveMiniMe]);

  if (webglFailed) {
    return (
      <div className="v2-card-static rounded-3xl bg-paper-card p-8 flex flex-col items-center justify-center min-h-[340px] text-center">
        <div className="w-20 h-20 rounded-2xl bg-arcade-marigold border-2 border-ink flex items-center justify-center text-4xl mb-4 animate-v2-float">
          👋🏽
        </div>
        <p className="font-display font-bold text-ink text-lg">Mini-Pronay Studio Stage</p>
        <p className="text-sm text-ink-muted mt-1">{bubbleText}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Floating Speech Caption from Mini-Pronay */}
      <div className="flex justify-center sm:justify-start mb-3">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-paper-card border-2 border-ink shadow-[3px_3px_0px_#141413] text-xs font-medium text-ink">
          <Sparkles className="w-3.5 h-3.5 text-arcade-coral shrink-0" />
          <span>{bubbleText}</span>
        </div>
      </div>

      {/* Main Three.js Interactive Container */}
      <div className="relative rounded-3xl bg-gradient-to-b from-paper-card to-paper-warm border-2 border-ink shadow-[6px_6px_0px_#141413] overflow-hidden">
        {/* Top corner badge */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-paper-cream/90 border border-ink/20 text-[10px] font-mono font-bold uppercase tracking-wider text-ink">
          <span className="w-2 h-2 rounded-full bg-arcade-mint animate-pulse"></span>
          <span>Live 3D Desk · Interactive</span>
        </div>

        {/* Manual Wave Button for Mobile Convenience */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playWave();
            waveTriggerRef.current = performance.now();
            setBubbleText('Wave back! Pick your challenge bracket on the left.');
            if (onWaveMiniMe) onWaveMiniMe();
          }}
          className="absolute bottom-3 right-3 z-10 v2-btn px-3 py-1.5 rounded-full bg-arcade-butter text-ink text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Hand className="w-3.5 h-3.5" />
          <span>Wave at Pronay</span>
        </button>

        {/* WebGL Mount Point */}
        <div
          ref={mountRef}
          className="w-full h-[330px] sm:h-[380px] lg:h-[420px] select-none touch-pan-y"
          aria-label="Interactive 3D Mini-Pronay Desk World"
        />
      </div>
    </div>
  );
}
