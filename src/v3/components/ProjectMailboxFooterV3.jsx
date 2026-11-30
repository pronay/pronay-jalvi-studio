import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Send, Mail, Plus, Minus, Phone, ArrowUp, ExternalLink, Copy, Check } from 'lucide-react';
import { v3Profile, v3ScopePills, v3BudgetOptions, v3Faqs } from '../data/v3Data';
import { soundEngine } from '../../v2/utils/soundEngine';

// Interactive Three.js 3D Studio Mailbox with Popping Flag (inspired by wowww.art)
function ThreeMailbox({ flagRaised, liteMode, onPoke }) {
  const mountRef = useRef(null);
  const flagRaisedRef = useRef(flagRaised);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    flagRaisedRef.current = flagRaised;
  }, [flagRaised]);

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

    const w = container.clientWidth || 380;
    const h = container.clientHeight || 380;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(3.2, 2.5, 4.6);
    camera.lookAt(0, 0.9, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd4d4d8, 1.35));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(5, 8, 5);
    key.castShadow = true;
    scene.add(key);

    const mailboxRoot = new THREE.Group();
    scene.add(mailboxRoot);

    const whiteGloss = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.16, metalness: 0.1 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.2, metalness: 0.85 });
    const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x0066ff, roughness: 0.28, metalness: 0.1 });
    const flagMat = new THREE.MeshStandardMaterial({ color: 0xff3b30, roughness: 0.3, metalness: 0.08 });

    // Chrome Base Disc + Post
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.09, 36), chromeMat);
    plate.receiveShadow = true;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.15, 20), chromeMat);
    post.position.y = 0.6;
    mailboxRoot.add(plate, post);

    // Rounded Arch Mailbox Body
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, 1.38, 0);
    mailboxRoot.add(bodyGroup);

    const lowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 1.55), whiteGloss);
    lowerBox.castShadow = true;
    const archTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.55, 28, 1, false, 0, Math.PI), whiteGloss);
    archTop.rotation.x = Math.PI / 2;
    archTop.rotation.z = Math.PI / 2;
    archTop.position.y = 0.26;
    archTop.castShadow = true;

    // Front Cobalt Door (tilts open smoothly when flag raised!)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(0, -0.22, 0.78);
    const doorRect = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.06), cobaltMat);
    doorRect.position.y = 0.23;
    const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 24, 1, false, 0, Math.PI), cobaltMat);
    doorArch.rotation.x = Math.PI / 2;
    doorArch.rotation.z = Math.PI / 2;
    doorArch.position.y = 0.46;
    doorPivot.add(doorRect, doorArch);

    // Side Red Signal Flag Pivot
    const flagPivot = new THREE.Group();
    flagPivot.position.set(0.49, 0.12, 0.35);
    const flagArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.06), flagMat);
    flagArm.position.y = 0.28;
    const flagHead = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.28), flagMat);
    flagHead.position.set(0, 0.56, -0.14);
    flagPivot.add(flagArm, flagHead);

    // Sticker Accent Bands on Side
    const stickerDot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24), flagMat);
    stickerDot.rotation.z = Math.PI / 2;
    stickerDot.position.set(-0.47, 0.08, -0.2);

    bodyGroup.add(lowerBox, archTop, doorPivot, flagPivot, stickerDot);

    const pointer = { x: 0, y: 0 };
    const onMove = (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };

    const onClick = () => {
      soundEngine.playMailboxPop();
      if (onPoke) onPoke();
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

      if (!liteMode) {
        mailboxRoot.rotation.y += (pointer.x * 0.35 - 0.25 - mailboxRoot.rotation.y) * 0.06;
        mailboxRoot.position.y = Math.sin(t * 1.8) * 0.04;
      }

      // Flag springs upright cleanly when raised, lowers to horizontal rest otherwise
      const targetFlagAngle = flagRaisedRef.current ? 0 : Math.PI * 0.48;
      flagPivot.rotation.x += (targetFlagAngle - flagPivot.rotation.x) * 0.14;

      // Front door cracks invitingly when raised
      const targetDoorAngle = flagRaisedRef.current ? 0.38 : 0.05;
      doorPivot.rotation.x += (targetDoorAngle - doorPivot.rotation.x) * 0.1;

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
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
    };
  }, [liteMode, onPoke]);

  if (failed) {
    return (
      <div className="h-72 rounded-3xl bg-[#F5F5F5] flex items-center justify-center font-mono text-xs text-black/50">
        Pronay’s Direct Studio Inbox
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[400px] flex flex-col items-center justify-center">
      <div ref={mountRef} className="w-full h-full cursor-pointer" title="Click the 3D Mailbox" />
      <span className="font-mono text-[10px] text-black/45">
        {flagRaised ? '🚩 Signal raised · Ready to fold & send' : 'Click 3D mailbox or pick a scope pill'}
      </span>
    </div>
  );
}

export default function ProjectMailboxFooterV3({ liteMode, onToggleLiteMode, liveTime }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [selectedScopes, setSelectedScopes] = useState(['Boutique Showcase Capsule']);
  const [budget, setBudget] = useState(v3BudgetOptions[0].value);
  const [notes, setNotes] = useState('');
  const [flagRaised, setFlagRaised] = useState(false);

  const [openFaq, setOpenFaq] = useState(null);
  const [dialerOpen, setDialerOpen] = useState(false);
  const [dialDigits, setDialDigits] = useState('9987415051');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const toggleScope = (pill) => {
    soundEngine.playMailboxPop();
    setFlagRaised(true);
    setSelectedScopes((prev) =>
      prev.includes(pill) ? (prev.length > 1 ? prev.filter((p) => p !== pill) : prev) : [...prev, pill]
    );
  };

  const buildBrief = () => {
    return `PRONAY JALVI STUDIO — PROJECT INQUIRY BRIEF
--------------------------------------------------
Name: ${name || 'Not specified'}
Email: ${email || 'Will confirm'}
Brand / Company: ${company || 'Optional'}
Building: ${selectedScopes.join(', ')}
Bracket: ${budget}

Project Notes:
${notes || 'Looking forward to discussing this project with you!'}`;
  };

  const handleWhatsApp = (e) => {
    if (e) e.preventDefault();
    soundEngine.playLevelUp();
    setFlagRaised(true);
    window.open(`https://wa.me/${v3Profile.phoneRaw}?text=${encodeURIComponent(buildBrief())}`, '_blank');
  };

  const handleEmail = () => {
    soundEngine.playLevelUp();
    setFlagRaised(true);
    const subj = encodeURIComponent(`[Project Inquiry] ${company || name || 'New Brief'} — ${selectedScopes[0]}`);
    window.open(`mailto:${v3Profile.email}?subject=${subj}&body=${encodeURIComponent(buildBrief())}`, '_blank');
  };

  const handleKeyPress = (k) => {
    soundEngine.playDTMF(k);
    if (k === 'C') setDialDigits('');
    else if (k === '←') setDialDigits((d) => d.slice(0, -1));
    else if (dialDigits.length < 10) setDialDigits((d) => d + String(k));
  };

  return (
    <>
      {/* =================================================================
          LIGHT PROJECT FORM + 3D STUDIO MAILBOX SECTION (wowww.art style)
         ================================================================= */}
      <section id="project" className="bg-white text-[#111111] py-20 sm:py-28 border-t border-black/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left 6 Cols: Ultra-Clean Seamless Grouped Inquiry Card */}
            <div className="lg:col-span-6 space-y-7">
              <div>
                <h2 className="font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] mb-2">
                  Start a project
                </h2>
                <p className="text-sm text-black/55">
                  Tell me what you’re navigating—and pick a channel to send it over.
                </p>
              </div>

              <form onSubmit={handleWhatsApp} className="space-y-6">
                {/* Grouped Neutral Inputs */}
                <div className="rounded-2xl bg-[#F5F5F5] overflow-hidden divide-y divide-black/10">
                  <input
                    type="text"
                    placeholder="Your name *"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!flagRaised && e.target.value.length > 1) setFlagRaised(true);
                    }}
                    className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Work email (or skip for WhatsApp)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Brand, store link, or company (optional)"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                  />
                </div>

                {/* Multi-select Scope Pills */}
                <div>
                  <span className="font-mono text-xs text-black/60 block mb-2.5">
                    What are we building?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {v3ScopePills.map((pill) => {
                      const active = selectedScopes.includes(pill);
                      return (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => toggleScope(pill)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-inter transition-all cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white font-medium'
                              : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                          }`}
                        >
                          {pill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget Bracket Pills */}
                <div>
                  <span className="font-mono text-xs text-black/60 block mb-2.5">
                    Starting comfort bracket
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {v3BudgetOptions.map((opt) => {
                      const active = budget === opt.value;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setBudget(opt.value);
                            setFlagRaised(true);
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0066FF] text-white font-semibold'
                              : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Brief Notes */}
                <div className="rounded-2xl bg-[#F5F5F5] p-1">
                  <textarea
                    rows={3}
                    placeholder="Share a quick goal or timeline..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-3 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none resize-none"
                  />
                </div>

                {/* Fold & Send Dual Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-4 px-6 rounded-full bg-[#111111] hover:bg-black/85 text-white font-inter text-xs sm:text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <span>Fold &amp; send on WhatsApp</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleEmail}
                    className="flex-1 py-4 px-6 rounded-full bg-[#F5F5F5] hover:bg-black hover:text-white text-[#111111] font-inter text-xs sm:text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Fold &amp; send via Email</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right 6 Cols: Three.js Interactive 3D Studio Mailbox */}
            <div className="lg:col-span-6">
              <ThreeMailbox
                flagRaised={flagRaised}
                liteMode={liteMode}
                onPoke={() => setFlagRaised((f) => !f)}
              />
            </div>

          </div>
        </div>
      </section>

      {/* =================================================================
          PITCH-BLACK CLOSING ACT, FAQ ACCORDION & LIVE MUMBAI FOOTER
         ================================================================= */}
      <footer className="bg-[#050506] text-white pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          
          {/* Closing Statement */}
          <div className="text-center pb-20 mb-20 border-b border-white/10">
            <span className="font-mono text-xs text-white/45 block mb-3">
              Got a bottleneck?
            </span>
            <h2 className="font-inter text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.04em] mb-6">
              Let’s make it{' '}
              <span className="font-instrument italic font-normal">effortless.</span>
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-xs text-white/70">
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{v3Profile.availability}</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDialerOpen((o) => !o);
                }}
                className="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-white text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Phone className="w-3 h-3" />
                <span>{dialerOpen ? 'Hide Phone Pad' : `Dial ${v3Profile.phoneDisplay}`}</span>
              </button>
            </div>

            {/* Expandable Sound-Enabled Keypad Dialer */}
            {dialerOpen && (
              <div className="max-w-xs mx-auto mt-8 p-5 rounded-2xl bg-[#111114] border border-white/15 text-left space-y-4">
                <div className="flex items-center justify-between font-mono text-sm">
                  <span className="text-emerald-400">+91 {dialDigits || '__________'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      navigator.clipboard.writeText(v3Profile.phoneDisplay);
                      setCopiedPhone(true);
                      setTimeout(() => setCopiedPhone(false), 2000);
                    }}
                    className="text-xs text-white/60 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'C'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKeyPress(k)}
                      className="py-2 rounded-lg bg-white/5 hover:bg-white/15 font-mono text-sm text-white cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>

                <a
                  href={`tel:+91${dialDigits || '9987415051'}`}
                  onClick={() => soundEngine.playLevelUp()}
                  className="block w-full text-center py-2.5 rounded-full bg-white text-black font-mono text-xs font-bold"
                >
                  Call +91 {dialDigits || '9987415051'}
                </a>
              </div>
            )}
          </div>

          {/* 2-Column Clean FAQ Accordion (wowww.art style) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-20 mb-14 border-b border-white/10">
            <div className="lg:col-span-5">
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                Questions, answered.
              </h3>
            </div>
            <div className="lg:col-span-7 divide-y divide-white/15">
              {v3Faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-5 first:pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setOpenFaq(isOpen ? null : idx);
                      }}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="font-inter text-sm sm:text-base text-white/90 group-hover:text-white">
                        {faq.q}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                        {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="text-xs sm:text-sm text-white/60 leading-relaxed mt-3 pr-8">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Crisp Editorial Footer Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-white/10">
            <div>
              <p className="font-inter text-xl sm:text-2xl font-semibold tracking-tight mb-3">
                Visuals, Web &amp; Systems by{' '}
                <span className="font-instrument italic font-normal">{v3Profile.name}.</span>
              </p>
              <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-white/55">
                <span>Mumbai {liveTime}</span>
                <a href={`mailto:${v3Profile.email}`} className="text-white hover:text-emerald-300 transition-colors">
                  {v3Profile.email}
                </a>
                <a
                  href={v3Profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 font-mono text-xs text-white/60">
              <a href="#work" className="hover:text-white">Work</a>
              <a href="#chessboard" className="hover:text-white">Experience</a>
              <a href="#services" className="hover:text-white">Services</a>
              <a href="#project" className="hover:text-white">Contact</a>
              <a href="/" className="hover:text-white">V1 Atelier</a>
              <a href="/v2" className="hover:text-white">V2 Quest</a>
            </div>
          </div>

          {/* Bottom Legal / Mode / Back to Top */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-white/45">
            <span>© 2026 Pronay Jalvi.</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleLiteMode();
              }}
              className="hover:text-white cursor-pointer"
            >
              {liteMode ? 'Accessibility / Lite Mode: ON' : 'Accessibility / Lite Mode: OFF'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
            >
              <span>back to top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>

        </div>
      </footer>
    </>
  );
}
