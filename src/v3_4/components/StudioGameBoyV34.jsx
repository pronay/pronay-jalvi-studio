import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useViewportV34 } from '../utils/useViewportV34';
import { guideDone, useGuide } from '../utils/guideV34';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Gamepad2,
  Smartphone
} from 'lucide-react';
import {
  OLED_W,
  OLED_H,
  ARCADE_CARTRIDGES,
  createGameState,
  stepGameState,
  triggerGameButton,
  renderGameScreen
} from '../games/arcadeEnginesV34';
import { arcadeSfxV34 } from '../utils/arcadeSfxV34';

const BEST_STORAGE_KEY = 'pj_v34_arcade_bests';

function readSavedBests() {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    return raw ? JSON.parse(raw) || {} : {};
  } catch {
    return {};
  }
}

function writeSavedBests(bests) {
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(bests));
  } catch {
    // Ignore private mode / quota issues
  }
}

export default function StudioGameBoyV34({ onPlayingChange }) {
  const consoleRef = useRef(null);
  // Finishing every demo on the page turns the console gold.
  const { coins: guideCoins, total: guideTotal } = useGuide();
  const gold = guideCoins >= guideTotal;

  // Phones & tablets (portrait): the arcade fills exactly one screen and the console scales to fit.
  // Sideways phones can't fit a vertical console, so they get a "turn upright" note instead.
  const { compact, landscapePhone } = useViewportV34();
  const playAreaRef = useRef(null);
  const [fitScale, setFitScale] = useState(1);
  const [tooSmall, setTooSmall] = useState(false);
  const fs = compact && !landscapePhone && !tooSmall;

  useEffect(() => {
    setTooSmall(false);
  }, [compact, landscapePhone]);

  useLayoutEffect(() => {
    if (!fs) return undefined;
    const area = playAreaRef.current;
    const unit = consoleRef.current;
    if (!area || !unit) return undefined;
    const fit = () => {
      const s = Math.min(1.3, (area.clientWidth - 6) / unit.offsetWidth, (area.clientHeight - 4) / unit.offsetHeight);
      if (s < 0.68) setTooSmall(true); // too cramped to play: fall back to the normal layout
      else setFitScale(s);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(area);
    return () => ro.disconnect();
  }, [fs]);
  const canvasRef = useRef(null);

  const [cartId, setCartId] = useState('stack');
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [bests, setBests] = useState(readSavedBests);
  const [pressedBtn, setPressedBtn] = useState(null);

  const stateRef = useRef(createGameState('stack', 'idle'));
  const statusRef = useRef(status);
  const bestsRef = useRef(bests);
  const heldRef = useRef({ LEFT: false, RIGHT: false, UP: false, DOWN: false });
  const repeatTimerRef = useRef(null);
  const repeatDelayRef = useRef(null);

  statusRef.current = status;
  bestsRef.current = bests;

  const activeCart = ARCADE_CARTRIDGES.find((c) => c.id === cartId) || ARCADE_CARTRIDGES[0];
  const currentBest = bests[cartId] || 0;

  useEffect(() => {
    onPlayingChange?.(status === 'playing');
    return () => onPlayingChange?.(false);
  }, [status, onPlayingChange]);

  const handleScoreUpdate = useCallback(
    (nextScore) => {
      setScore(nextScore);
      setBests((prev) => {
        if (nextScore <= (prev[cartId] || 0)) return prev;
        const updated = { ...prev, [cartId]: nextScore };
        writeSavedBests(updated);
        return updated;
      });
    },
    [cartId]
  );

  const selectCartridge = useCallback((nextId) => {
    guideDone('arcade-cart');
    arcadeSfxV34.playCartridgeSwap();
    setCartId(nextId);
    setScore(0);
    setStatus('idle');
    stateRef.current = createGameState(nextId, 'idle');
  }, []);

  const cycleCartridge = useCallback(() => {
    const idx = ARCADE_CARTRIDGES.findIndex((c) => c.id === cartId);
    const next = ARCADE_CARTRIDGES[(idx + 1) % ARCADE_CARTRIDGES.length];
    selectCartridge(next.id);
  }, [cartId, selectCartridge]);

  const startOrRestart = useCallback(() => {
    arcadeSfxV34.playBootChime();
    setScore(0);
    setStatus('playing');
    stateRef.current = createGameState(cartId, 'playing');
  }, [cartId]);

  const handleStartPress = useCallback(() => {
    const cur = stateRef.current;
    if (cur.status === 'idle' || cur.status === 'gameover') {
      startOrRestart();
    } else if (cur.status === 'playing') {
      arcadeSfxV34.playButtonB();
      cur.status = 'paused';
      setStatus('paused');
    } else if (cur.status === 'paused') {
      arcadeSfxV34.playButtonA();
      cur.status = 'playing';
      setStatus('playing');
    }
  }, [startOrRestart]);

  const handleButtonAction = useCallback(
    (btn) => {
      if (btn === 'A' || btn === 'START') guideDone('arcade-a');
      const cur = stateRef.current;
      if (cur.status === 'idle' || cur.status === 'gameover') {
        if (btn === 'A' || btn === 'START') {
          startOrRestart();
        }
        return;
      }
      if (cur.status === 'paused') {
        if (btn === 'A' || btn === 'START') {
          arcadeSfxV34.playButtonA();
          cur.status = 'playing';
          setStatus('playing');
        }
        return;
      }

      if (btn === 'A') arcadeSfxV34.playButtonA();
      else if (btn === 'B') arcadeSfxV34.playButtonB();
      else arcadeSfxV34.playDpad();

      triggerGameButton(cur, btn, handleScoreUpdate);
      if (cur.status !== status) setStatus(cur.status);
    },
    [handleScoreUpdate, startOrRestart, status]
  );

  const stopDpadHold = useCallback(() => {
    heldRef.current.LEFT = false;
    heldRef.current.RIGHT = false;
    heldRef.current.UP = false;
    heldRef.current.DOWN = false;
    setPressedBtn(null);
    if (repeatDelayRef.current) clearTimeout(repeatDelayRef.current);
    if (repeatTimerRef.current) clearInterval(repeatTimerRef.current);
  }, []);

  const beginDpadHold = useCallback(
    (dir) => {
      stopDpadHold();
      heldRef.current[dir] = true;
      setPressedBtn(dir);
      handleButtonAction(dir);

      repeatDelayRef.current = setTimeout(() => {
        repeatTimerRef.current = setInterval(() => {
          if (stateRef.current.status === 'playing') {
            triggerGameButton(stateRef.current, dir, handleScoreUpdate);
          }
        }, 105);
      }, 185);
    },
    [handleButtonAction, handleScoreUpdate, stopDpadHold]
  );

  // Main OLED animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = OLED_W * dpr;
    canvas.height = OLED_H * dpr;

    let animId;
    let prevMs = performance.now();
    const startMs = prevMs;

    const loop = (now) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevMs) / 1000));
      prevMs = now;

      const cur = stateRef.current;
      stepGameState(cur, dt, heldRef.current, handleScoreUpdate);

      if (cur.status !== statusRef.current) {
        statusRef.current = cur.status;
        setStatus(cur.status);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderGameScreen(ctx, cur, bestsRef.current[cur.gameId] || 0, (now - startMs) / 1000);
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [handleScoreUpdate]);

  useEffect(() => () => stopDpadHold(), [stopDpadHold]);

  // Keyboard support ONLY when console is focused (never blocks page scrolling elsewhere)
  const handleKeyDown = (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const keyMap = {
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
      a: 'A',
      A: 'A',
      ' ': 'A',
      b: 'B',
      B: 'B',
      Enter: 'START'
    };
    const mapped = keyMap[e.key];
    if (!mapped) return;
    e.preventDefault();
    if (mapped === 'START') {
      handleStartPress();
      return;
    }
    if (mapped === 'LEFT' || mapped === 'RIGHT' || mapped === 'UP' || mapped === 'DOWN') {
      if (!e.repeat) beginDpadHold(mapped);
    } else {
      setPressedBtn(mapped);
      handleButtonAction(mapped);
    }
  };

  const handleKeyUp = (e) => {
    if (e.key.startsWith('Arrow')) {
      stopDpadHold();
    } else {
      setPressedBtn(null);
    }
  };

  return (
    <div
      id="arcade"
      data-settle={fs ? 'both' : undefined}
      className={fs ? 'pj-fullvh flex flex-col pt-14 pb-1' : 'pt-4 pb-16 sm:py-20 border-b border-white/10'}
    >
      <div className={fs ? 'max-w-5xl w-full mx-auto flex flex-col flex-1 min-h-0' : 'max-w-5xl mx-auto'}>
        <div className={fs ? 'sr-only' : 'text-center mb-8 sm:mb-12 space-y-2.5'}>
          {!fs && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/25 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300">
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Bonus · 6 games I built for this page</span>
            </span>
          )}
          <h3
            className={`font-inter font-semibold tracking-tight text-white ${
              fs ? 'text-lg sm:text-2xl leading-tight' : 'text-2xl sm:text-4xl'
            }`}
          >
            Still browsing?{' '}
            <span className="font-instrument italic font-normal text-white/85">
              Pick a cartridge.
            </span>
          </h3>
          {!fs && (
            <p className="font-mono text-xs text-white/65">
              Also a demo of the interactive work I do. Tap a game, then press START or A.
            </p>
          )}
        </div>

        <div
          className={
            fs ? 'flex flex-col flex-1 min-h-0 gap-1' : 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center'
          }
        >
          {/* Cartridge shelf: one swipeable row on full-screen phones, a grid elsewhere */}
          <div className={fs ? 'order-1' : 'lg:col-span-5 space-y-4 order-1'}>
            <div
              className={
                fs
                  ? 'flex gap-1.5 overflow-x-auto -mx-5 px-5 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                  : 'grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-2 gap-2'
              }
            >
              {ARCADE_CARTRIDGES.map((c) => {
                const active = c.id === cartId;
                const best = bests[c.id] || 0;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectCartridge(c.id)}
                    data-guide={c.id === ARCADE_CARTRIDGES[1].id ? 'arcade-cart' : undefined}
                    className={`group text-left border transition-all cursor-pointer ${
                      fs
                        ? 'shrink-0 h-9 px-3 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap'
                        : 'p-2.5 sm:p-3 rounded-xl'
                    } ${
                      active
                        ? 'bg-white text-[#111111] border-white shadow-[0_10px_28px_rgba(200,255,232,0.16)]'
                        : 'bg-white/[0.04] text-white/80 border-white/10 hover:bg-white/[0.09] hover:border-white/25'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-1 font-mono text-[10px] ${fs ? '' : 'mb-1'}`}
                    >
                      <span className={active ? 'text-emerald-700 font-bold' : 'text-white/60'}>
                        {c.num}
                      </span>
                      {best > 0 && (
                        <span
                          className={`inline-flex items-center gap-0.5 font-bold ${
                            active ? 'text-amber-600' : 'text-emerald-300'
                          }`}
                        >
                          <Trophy className="w-2.5 h-2.5" />
                          {best}
                        </span>
                      )}
                    </div>
                    <div className="font-inter text-xs sm:text-sm font-semibold truncate">
                      {c.short}
                    </div>
                    <div
                      className={`hidden lg:block font-mono text-[10px] truncate mt-0.5 ${
                        active ? 'text-black/60' : 'text-white/60'
                      }`}
                    >
                      {c.tagline}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-emerald-300 font-bold">{activeCart.title}</span>
                <span className="text-white/55">Best: {currentBest}</span>
              </div>
              <p className="font-mono text-xs text-white/75">{activeCart.hint}</p>
              <p className="font-mono text-[10px] text-white/60">
                Play via console buttons on right, or click inside unit to use keyboard arrows + A/B/Enter.
              </p>
            </div>
          </div>

          {/* Warm stone-grey handheld console (original studio design) */}
          <div
            ref={playAreaRef}
            className={fs ? 'order-2 relative flex-1 min-h-0' : 'lg:col-span-7 flex justify-center order-2'}
          >
            {compact && landscapePhone && (
              <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-white/[0.04] p-6 text-center space-y-2">
                <Smartphone className="w-6 h-6 mx-auto text-emerald-300" />
                <p className="font-inter text-sm font-semibold text-white">Turn your phone upright to play</p>
                <p className="font-mono text-[11px] text-white/60">The console is built for portrait.</p>
              </div>
            )}
            <div
              hidden={compact && landscapePhone}
              style={
                fs
                  ? {
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      maxWidth: 'none',
                      transform: `translate(-50%, -50%) scale(${fitScale})`
                    }
                  : undefined
              }
              ref={consoleRef}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              aria-label="Studio Pocket Handheld Console"
              className={`relative w-[354px] max-w-full sm:w-[372px] rounded-tl-[20px] rounded-tr-[20px] rounded-bl-[20px] rounded-br-[54px] bg-gradient-to-b ${gold ? 'from-[#F6DA8A] via-[#E7BE55] to-[#CFA036]' : 'from-[#E5E3DB] via-[#DCDAD0] to-[#CECBBF]'} p-4 sm:p-5 pb-7 shadow-[0_28px_70px_rgba(0,0,0,0.72),inset_0_2px_2px_rgba(255,255,255,0.85),inset_0_-4px_8px_rgba(0,0,0,0.16)] border border-white/30 select-none focus:outline-none focus:ring-2 focus:ring-emerald-400/70 touch-pan-y`}
            >
              {/* Top molded groove + power ridge */}
              <div
                className={`flex items-center justify-between border-b border-black/15 px-1 ${
                  fs ? 'pb-1.5 mb-2' : 'pb-2.5 mb-2.5'
                }`}
              >
                <span className="px-2 py-0.5 rounded-full bg-black/[0.06] font-mono text-[8px] tracking-[0.16em] text-black/55 uppercase">
                  ◂ OFF · ON ▸
                </span>
                <span className="font-mono text-[9px] text-black/60 tracking-wider font-semibold">
                  {activeCart.num} · {activeCart.short.toUpperCase()}
                </span>
              </div>

              {/* Recessed Slate Display Bezel */}
              <div className="rounded-tl-xl rounded-tr-xl rounded-bl-xl rounded-br-[34px] bg-[#50535D] p-3 sm:p-3.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.5)] border border-black/20">
                <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.16em] text-white/75 mb-2">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full transition-colors ${
                        status === 'playing'
                          ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]'
                          : 'bg-red-500 shadow-[0_0_6px_#EF4444]'
                      }`}
                    />
                    <span>BATTERY</span>
                  </span>
                  <span className="hidden sm:inline truncate">PJ STUDIO · 6 CARTRIDGES</span>
                  <span className="sm:hidden">SCORE {score}</span>
                </div>

                {/* High-Contrast Backlit OLED Matrix Canvas */}
                <div className="rounded-lg overflow-hidden bg-[#0A140F] border-2 border-black/75 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)]">
                  <canvas
                    ref={canvasRef}
                    onClick={() => handleButtonAction('A')}
                    className="w-full h-auto block cursor-pointer touch-pan-y"
                    style={{ aspectRatio: `${OLED_W} / ${OLED_H}` }}
                  />
                </div>

                <div className="mt-1.5 flex items-center justify-between font-mono text-[8.5px] text-white/65">
                  <span className="truncate">{activeCart.hint}</span>
                  <span className="shrink-0 ml-2">BEST {currentBest}</span>
                </div>
              </div>

              {/* Console Brand Silkscreen */}
              <div className={`px-1 flex items-baseline gap-1.5 ${fs ? 'mt-2 mb-1.5' : 'mt-2.5 mb-3'}`}>
                <span className="font-inter text-[11px] font-bold tracking-tight text-[#232D6B]">
                  PRONAY
                </span>
                <span className="font-inter italic text-[15px] font-extrabold tracking-tight text-[#232D6B]">
                  POCKET BOY
                </span>
                <span className="font-mono text-[8px] font-bold text-[#232D6B]/70">PJ-06</span>
              </div>

              {/* Lower Control Deck: Classic 4-Way Cross + Angled Magenta B / A */}
              <div className="flex items-center justify-between px-1.5 sm:px-2 mt-1">
                {/* Tactile 4-Way Cross D-Pad */}
                <div
                  className="relative w-[106px] h-[106px] sm:w-[114px] sm:h-[114px] shrink-0"
                  style={{ touchAction: 'none' }}
                >
                  {/* Vertical & Horizontal cross backing */}
                  <div className="absolute left-[34px] sm:left-[37px] top-0 w-[38px] sm:w-[40px] h-full rounded-md bg-[#1D1E22] shadow-[0_4px_0_#0A0A0D]" />
                  <div className="absolute top-[34px] sm:top-[37px] left-0 h-[38px] sm:h-[40px] w-full rounded-md bg-[#1D1E22] shadow-[0_4px_0_#0A0A0D]" />

                  {/* Center thumb dimple */}
                  <div className="pointer-events-none absolute left-[41px] sm:left-[44px] top-[41px] sm:top-[44px] w-[24px] sm:w-[26px] h-[24px] sm:h-[26px] rounded-full bg-[#15161A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)] z-10" />

                  <button
                    type="button"
                    aria-label="D-Pad Up"
                    onPointerDown={(e) => { e.preventDefault(); beginDpadHold('UP'); }}
                    onPointerUp={stopDpadHold}
                    onPointerLeave={stopDpadHold}
                    onPointerCancel={stopDpadHold}
                    className={`absolute left-[34px] sm:left-[37px] top-0 w-[38px] sm:w-[40px] h-[38px] sm:h-[40px] rounded-t-md flex items-center justify-center text-white/55 hover:text-white cursor-pointer z-20 transition-transform ${
                      pressedBtn === 'UP' ? 'translate-y-[2px] text-emerald-300' : ''
                    }`}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="D-Pad Down"
                    onPointerDown={(e) => { e.preventDefault(); beginDpadHold('DOWN'); }}
                    onPointerUp={stopDpadHold}
                    onPointerLeave={stopDpadHold}
                    onPointerCancel={stopDpadHold}
                    className={`absolute left-[34px] sm:left-[37px] bottom-0 w-[38px] sm:w-[40px] h-[38px] sm:h-[40px] rounded-b-md flex items-center justify-center text-white/55 hover:text-white cursor-pointer z-20 transition-transform ${
                      pressedBtn === 'DOWN' ? 'translate-y-[2px] text-emerald-300' : ''
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="D-Pad Left"
                    onPointerDown={(e) => { e.preventDefault(); beginDpadHold('LEFT'); }}
                    onPointerUp={stopDpadHold}
                    onPointerLeave={stopDpadHold}
                    onPointerCancel={stopDpadHold}
                    className={`absolute top-[34px] sm:top-[37px] left-0 w-[38px] sm:w-[40px] h-[38px] sm:h-[40px] rounded-l-md flex items-center justify-center text-white/55 hover:text-white cursor-pointer z-20 transition-transform ${
                      pressedBtn === 'LEFT' ? 'translate-y-[2px] text-emerald-300' : ''
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="D-Pad Right"
                    onPointerDown={(e) => { e.preventDefault(); beginDpadHold('RIGHT'); }}
                    onPointerUp={stopDpadHold}
                    onPointerLeave={stopDpadHold}
                    onPointerCancel={stopDpadHold}
                    className={`absolute top-[34px] sm:top-[37px] right-0 w-[38px] sm:w-[40px] h-[38px] sm:h-[40px] rounded-r-md flex items-center justify-center text-white/55 hover:text-white cursor-pointer z-20 transition-transform ${
                      pressedBtn === 'RIGHT' ? 'translate-y-[2px] text-emerald-300' : ''
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Angled Classic Magenta B & A Dome Buttons */}
                <div
                  className="flex items-start gap-4 sm:gap-5 pr-1"
                  style={{ touchAction: 'manipulation' }}
                >
                  <div className="flex flex-col items-center translate-y-4">
                    <button
                      type="button"
                      aria-label="Game Boy B Button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setPressedBtn('B');
                        handleButtonAction('B');
                      }}
                      onPointerUp={() => setPressedBtn(null)}
                      onPointerLeave={() => setPressedBtn(null)}
                      className={`w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-gradient-to-b from-[#B42462] to-[#8B1648] border border-black/30 cursor-pointer transition-all ${
                        pressedBtn === 'B'
                          ? 'translate-y-[3px] shadow-[0_1px_0_#4E0B27,inset_0_2px_4px_rgba(0,0,0,0.4)]'
                          : 'shadow-[0_4px_0_#4E0B27,0_7px_12px_rgba(0,0,0,0.28),inset_0_2px_2px_rgba(255,255,255,0.28)]'
                      }`}
                    />
                    <span className="font-mono text-[10px] font-bold tracking-widest text-[#232D6B] mt-1.5 -rotate-12">
                      B
                    </span>
                  </div>

                  <div className="relative flex flex-col items-center -translate-y-1">
                    <button
                      type="button"
                      aria-label="Game Boy A Button"
                      data-guide="arcade-a"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setPressedBtn('A');
                        handleButtonAction('A');
                      }}
                      onPointerUp={() => setPressedBtn(null)}
                      onPointerLeave={() => setPressedBtn(null)}
                      className={`w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-gradient-to-b from-[#B42462] to-[#8B1648] border border-black/30 cursor-pointer transition-all ${
                        pressedBtn === 'A'
                          ? 'translate-y-[3px] shadow-[0_1px_0_#4E0B27,inset_0_2px_4px_rgba(0,0,0,0.4)]'
                          : 'shadow-[0_4px_0_#4E0B27,0_7px_12px_rgba(0,0,0,0.28),inset_0_2px_2px_rgba(255,255,255,0.28)]'
                      }`}
                    />
                    <span className="font-mono text-[10px] font-bold tracking-widest text-[#232D6B] mt-1.5 -rotate-12">
                      A
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Deck: Tilted SELECT / START Pills + 6 Diagonal Speaker Slots */}
              <div className={`flex items-end justify-between px-2 ${fs ? 'mt-3' : 'mt-5'}`}>
                <div className="w-8" aria-hidden="true" />

                <div className="flex items-center gap-4 pb-1">
                  <div className="flex flex-col items-center -rotate-[24deg]">
                    <button
                      type="button"
                      aria-label="Select next cartridge"
                      onClick={cycleCartridge}
                      className="w-11 h-3 rounded-full bg-[#686B74] hover:bg-[#4E5159] active:translate-y-[1.5px] shadow-[0_2px_0_#2C2E33] cursor-pointer transition-all"
                    />
                    <span className="font-mono text-[8px] font-bold tracking-wider text-[#232D6B] mt-1.5">
                      SELECT
                    </span>
                  </div>

                  <div className="flex flex-col items-center -rotate-[24deg]">
                    <button
                      type="button"
                      aria-label="Start or pause game"
                      onClick={handleStartPress}
                      className="w-11 h-3 rounded-full bg-[#686B74] hover:bg-[#4E5159] active:translate-y-[1.5px] shadow-[0_2px_0_#2C2E33] cursor-pointer transition-all"
                    />
                    <span className="font-mono text-[8px] font-bold tracking-wider text-[#232D6B] mt-1.5">
                      START
                    </span>
                  </div>
                </div>

                {/* Iconic 6 Diagonal Speaker Grille Vents */}
                <div className="flex items-center gap-1.5 -rotate-[26deg] translate-y-1 pr-1" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-7 rounded-full bg-black/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
