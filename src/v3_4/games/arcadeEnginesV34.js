import { arcadeSfxV34 } from '../utils/arcadeSfxV34';

export const OLED_W = 280;
export const OLED_H = 260;

export const ARCADE_CARTRIDGES = [
  {
    id: 'stack',
    num: '01',
    short: 'Stack',
    title: 'STUDIO STACK',
    tagline: 'Drop layers dead-center',
    hint: 'A / START: Drop block',
    accent: '#34D399'
  },
  {
    id: 'rally',
    num: '02',
    short: 'Rally',
    title: 'VERTEX RALLY',
    tagline: 'Beat Pronay Bot to 5',
    hint: '◄ ► Hold to steer · First to 5',
    accent: '#38BDF8'
  },
  {
    id: 'tetris',
    num: '03',
    short: 'Tetris',
    title: 'PIXEL TETRIS',
    tagline: 'Clear rows · Classic 7-bag',
    hint: '◄ ► Move · A/▲ Rotate · ▼ Soft · B Drop',
    accent: '#F5A623'
  },
  {
    id: 'snake',
    num: '04',
    short: 'Snake',
    title: 'MINT SNAKE',
    tagline: 'Grow tail · Don’t hit wall',
    hint: '▲ ▼ ◄ ► Steer 4-way',
    accent: '#0E9F6E'
  },
  {
    id: 'breaker',
    num: '05',
    short: 'Breaker',
    title: 'MINT BREAKER',
    tagline: 'Shatter studio brick waves',
    hint: '◄ ► Steer · A Launch',
    accent: '#A78BFA'
  },
  {
    id: 'dodge',
    num: '06',
    short: 'Dodge',
    title: 'BUG DODGE',
    tagline: 'Grab mint · Dodge coral bugs',
    hint: '◄ ► Switch lane · A Phase Dash',
    accent: '#FF5D3A'
  }
];

function drawOledBackdrop(ctx) {
  ctx.fillStyle = '#0A140F';
  ctx.fillRect(0, 0, OLED_W, OLED_H);

  // Subtle retro LCD scanline & pixel grid texture
  ctx.fillStyle = 'rgba(200, 255, 232, 0.028)';
  for (let y = 0; y < OLED_H; y += 4) {
    ctx.fillRect(0, y, OLED_W, 1);
  }
}

function drawStatusOverlay(ctx, cart, state, bestScore, timeSec) {
  const blink = Math.sin(timeSec * 4.5) > -0.15;

  if (state.status === 'idle') {
    ctx.fillStyle = 'rgba(10, 20, 15, 0.72)';
    ctx.fillRect(24, 68, OLED_W - 48, 122);
    ctx.strokeStyle = 'rgba(200, 255, 232, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 68, OLED_W - 48, 122);

    ctx.fillStyle = cart.accent;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`CART ${cart.num}`, OLED_W / 2, 92);

    ctx.fillStyle = '#C8FFE8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(cart.title, OLED_W / 2, 118);

    ctx.fillStyle = 'rgba(200, 255, 232, 0.65)';
    ctx.font = '10px monospace';
    ctx.fillText(cart.tagline, OLED_W / 2, 138);

    if (blink) {
      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('▶ PRESS START OR [A]', OLED_W / 2, 170);
    }
    ctx.textAlign = 'left';
  } else if (state.status === 'paused') {
    ctx.fillStyle = 'rgba(10, 20, 15, 0.78)';
    ctx.fillRect(0, 0, OLED_W, OLED_H);
    ctx.fillStyle = '#C8FFE8';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', OLED_W / 2, OLED_H / 2 - 6);
    ctx.fillStyle = '#34D399';
    ctx.font = '10px monospace';
    ctx.fillText('PRESS START TO RESUME', OLED_W / 2, OLED_H / 2 + 16);
    ctx.textAlign = 'left';
  } else if (state.status === 'gameover') {
    ctx.fillStyle = 'rgba(10, 20, 15, 0.84)';
    ctx.fillRect(20, 60, OLED_W - 40, 138);
    ctx.strokeStyle = state.won ? '#34D399' : '#FF5D3A';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 60, OLED_W - 40, 138);

    ctx.textAlign = 'center';
    ctx.fillStyle = state.won ? '#34D399' : '#FF5D3A';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(state.won ? 'LAUNCH CLEARED!' : 'GAME OVER', OLED_W / 2, 92);

    ctx.fillStyle = '#C8FFE8';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`SCORE: ${state.score}   BEST: ${Math.max(bestScore, state.score)}`, OLED_W / 2, 122);

    if (state.score > 0 && state.score >= bestScore) {
      ctx.fillStyle = '#F5A623';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('★ NEW HIGH SCORE ★', OLED_W / 2, 144);
    }

    if (blink) {
      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('START / [A] PLAY AGAIN', OLED_W / 2, 176);
    }
    ctx.textAlign = 'left';
  }
}

// ============================================================================
// 1. STUDIO STACK
// ============================================================================
const STACK_PALETTE = ['#34D399', '#38BDF8', '#F5A623', '#A78BFA', '#FF5D3A', '#C8FFE8', '#F472B6'];

function initStack(status = 'idle') {
  const initW = 114;
  return {
    gameId: 'stack',
    status,
    score: 0,
    won: false,
    stack: [{ x: (OLED_W - initW) / 2, w: initW, color: '#1F3A2E' }],
    moving: { x: 20, w: initW, dir: 1, speed: 122 },
    scraps: [],
    camY: 0,
    targetCamY: 0,
    flashText: '',
    flashTimer: 0
  };
}

function stepStack(st, dt, held) {
  if (st.status === 'idle') {
    const m = st.moving;
    m.x += m.dir * 95 * dt;
    if (m.x <= 18) { m.x = 18; m.dir = 1; }
    if (m.x + m.w >= OLED_W - 18) { m.x = OLED_W - 18 - m.w; m.dir = -1; }
    return;
  }
  if (st.status !== 'playing') return;

  const m = st.moving;
  m.x += m.dir * m.speed * dt;
  if (m.x <= 12) { m.x = 12; m.dir = 1; }
  if (m.x + m.w >= OLED_W - 12) { m.x = OLED_W - 12 - m.w; m.dir = -1; }

  st.camY += (st.targetCamY - st.camY) * Math.min(1, dt * 8);
  if (st.flashTimer > 0) st.flashTimer -= dt;

  st.scraps.forEach((s) => {
    s.vy += 420 * dt;
    s.y += s.vy * dt;
    s.alpha -= dt * 1.6;
  });
  st.scraps = st.scraps.filter((s) => s.alpha > 0 && s.y < OLED_H + 80);
  void held;
}

function actionStack(st, btn, onScore) {
  if (btn !== 'A' && btn !== 'DOWN') return;
  const top = st.stack[st.stack.length - 1];
  const m = st.moving;
  const delta = m.x - top.x;

  let newX = m.x;
  let newW = m.w;
  const color = STACK_PALETTE[(st.stack.length - 1) % STACK_PALETTE.length];

  if (Math.abs(delta) <= 4.5) {
    newX = top.x;
    newW = top.w;
    st.flashText = 'PERFECT!';
    st.flashTimer = 0.8;
    arcadeSfxV34.playLineClear(2);
  } else {
    const oLeft = Math.max(top.x, m.x);
    const oRight = Math.min(top.x + top.w, m.x + m.w);
    const overlap = oRight - oLeft;

    if (overlap <= 4) {
      arcadeSfxV34.playGameOver();
      st.status = 'gameover';
      return;
    }

    const scrapW = m.w - overlap;
    const scrapX = delta > 0 ? oRight : m.x;
    const blockY = OLED_H - 36 - st.stack.length * 18 + st.camY;
    st.scraps.push({ x: scrapX, y: blockY, w: scrapW, vy: 20, color, alpha: 1 });

    newX = oLeft;
    newW = overlap;
    st.flashText = '';
    arcadeSfxV34.playDrop();
  }

  st.stack.push({ x: newX, w: newW, color });
  st.score = st.stack.length - 1;
  onScore?.(st.score);

  if (st.score === 7) {
    st.flashText = 'LAUNCHED! ENDLESS ↑';
    st.flashTimer = 1.4;
    arcadeSfxV34.playVictory();
  }

  if (st.stack.length > 6) {
    st.targetCamY = (st.stack.length - 6) * 18;
  }

  const nextSpeed = Math.min(250, 122 + st.score * 8);
  const spawnLeft = st.stack.length % 2 === 1;
  st.moving = {
    x: spawnLeft ? 14 : OLED_W - 14 - newW,
    w: newW,
    dir: spawnLeft ? 1 : -1,
    speed: nextSpeed
  };
}

function renderStack(ctx, st) {
  const rowH = 16;
  const stepY = 18;
  const baseY = OLED_H - 34;

  st.stack.forEach((b, i) => {
    const y = baseY - i * stepY + st.camY;
    if (y > OLED_H || y < -24) return;
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, y, b.w, rowH);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(b.x, y, b.w, 2);
  });

  if (st.status === 'playing' || st.status === 'idle') {
    const y = baseY - st.stack.length * stepY + st.camY;
    const col = STACK_PALETTE[(st.stack.length - 1) % STACK_PALETTE.length];
    ctx.fillStyle = col;
    ctx.fillRect(st.moving.x, y, st.moving.w, rowH);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(st.moving.x, y, st.moving.w, 2);
  }

  st.scraps.forEach((s) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, s.alpha);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x, s.y, s.w, rowH);
    ctx.restore();
  });

  ctx.fillStyle = 'rgba(200,255,232,0.85)';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`LVL ${String(st.score).padStart(2, '0')}`, 12, 20);

  if (st.flashTimer > 0 && st.flashText) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(st.flashText, OLED_W / 2, 42);
    ctx.textAlign = 'left';
  }
}

// ============================================================================
// 2. VERTEX RALLY (Vertical Top vs Bottom Pong)
// ============================================================================
function initRally(status = 'idle') {
  return {
    gameId: 'rally',
    status,
    score: 0,
    youPts: 0,
    botPts: 0,
    won: false,
    padW: 68,
    padH: 8,
    playerX: OLED_W / 2 - 34,
    botX: OLED_W / 2 - 34,
    ball: { x: OLED_W / 2, y: OLED_H / 2, vx: 118, vy: 158, r: 5 },
    flashTimer: 0
  };
}

function resetRallyBall(st, dirY = 1) {
  st.ball.x = OLED_W / 2;
  st.ball.y = OLED_H / 2;
  st.ball.vx = (Math.random() > 0.5 ? 1 : -1) * (95 + Math.random() * 45);
  st.ball.vy = dirY * 155;
}

function stepRally(st, dt, held, onScore) {
  if (st.status === 'idle') {
    const b = st.ball;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x - b.r < 10 || b.x + b.r > OLED_W - 10) b.vx *= -1;
    if (b.y < 38 || b.y > OLED_H - 38) b.vy *= -1;
    st.botX += ((b.x - st.padW / 2) - st.botX) * 0.14;
    st.playerX += ((b.x - st.padW / 2) - st.playerX) * 0.14;
    return;
  }
  if (st.status !== 'playing') return;

  if (st.flashTimer > 0) st.flashTimer -= dt;

  const pSpeed = 240;
  if (held.LEFT) st.playerX -= pSpeed * dt;
  if (held.RIGHT) st.playerX += pSpeed * dt;
  st.playerX = Math.max(8, Math.min(OLED_W - st.padW - 8, st.playerX));

  const aiTarget = st.ball.x - st.padW / 2;
  const aiMaxSpeed = 148 + st.youPts * 10;
  const diff = aiTarget - st.botX;
  st.botX += Math.sign(diff) * Math.min(Math.abs(diff), aiMaxSpeed * dt);
  st.botX = Math.max(8, Math.min(OLED_W - st.padW - 8, st.botX));

  const b = st.ball;
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  if (b.x - b.r <= 6) {
    b.x = 6 + b.r;
    b.vx = Math.abs(b.vx);
    arcadeSfxV34.playPaddleHit(0.82);
  } else if (b.x + b.r >= OLED_W - 6) {
    b.x = OLED_W - 6 - b.r;
    b.vx = -Math.abs(b.vx);
    arcadeSfxV34.playPaddleHit(0.82);
  }

  // Player paddle (bottom at y = OLED_H - 24)
  const py = OLED_H - 24;
  if (b.vy > 0 && b.y + b.r >= py && b.y - b.r <= py + st.padH && b.x >= st.playerX - 4 && b.x <= st.playerX + st.padW + 4) {
    b.y = py - b.r;
    const hitOffset = (b.x - (st.playerX + st.padW / 2)) / (st.padW / 2);
    const speedMag = Math.min(285, Math.hypot(b.vx, b.vy) * 1.045);
    b.vx = hitOffset * 185;
    b.vy = -Math.sqrt(Math.max(120 * 120, speedMag * speedMag - b.vx * b.vx));
    st.score += 1;
    onScore?.(st.score);
    arcadeSfxV34.playPaddleHit(1.18);
  }

  // Bot paddle (top at y = 30)
  const by = 30;
  if (b.vy < 0 && b.y - b.r <= by + st.padH && b.y + b.r >= by && b.x >= st.botX - 4 && b.x <= st.botX + st.padW + 4) {
    b.y = by + st.padH + b.r;
    const hitOffset = (b.x - (st.botX + st.padW / 2)) / (st.padW / 2);
    const speedMag = Math.min(285, Math.hypot(b.vx, b.vy) * 1.03);
    b.vx = hitOffset * 175;
    b.vy = Math.sqrt(Math.max(120 * 120, speedMag * speedMag - b.vx * b.vx));
    arcadeSfxV34.playPaddleHit(0.95);
  }

  // Point checks
  if (b.y < 14) {
    st.youPts += 1;
    st.score += 3;
    onScore?.(st.score);
    st.flashTimer = 0.65;
    if (st.youPts >= 5) {
      st.won = true;
      st.status = 'gameover';
      arcadeSfxV34.playVictory();
    } else {
      arcadeSfxV34.playEat();
      resetRallyBall(st, 1);
    }
  } else if (b.y > OLED_H - 6) {
    st.botPts += 1;
    if (st.botPts >= 5) {
      st.won = false;
      st.status = 'gameover';
      arcadeSfxV34.playGameOver();
    } else {
      arcadeSfxV34.playButtonB();
      resetRallyBall(st, -1);
    }
  }
}

function renderRally(ctx, st) {
  ctx.strokeStyle = 'rgba(200,255,232,0.14)';
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(10, OLED_H / 2);
  ctx.lineTo(OLED_W - 10, OLED_H / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FF5D3A';
  ctx.fillRect(st.botX, 30, st.padW, st.padH);

  ctx.fillStyle = '#34D399';
  ctx.fillRect(st.playerX, OLED_H - 24, st.padW, st.padH);

  ctx.fillStyle = '#C8FFE8';
  ctx.beginPath();
  ctx.arc(st.ball.x, st.ball.y, st.ball.r, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = 'bold 10px monospace';
  ctx.fillStyle = '#FF5D3A';
  ctx.fillText(`BOT ${st.botPts}`, 12, 18);
  ctx.fillStyle = '#34D399';
  ctx.textAlign = 'right';
  ctx.fillText(`YOU ${st.youPts} · SCORE ${st.score}`, OLED_W - 12, 18);
  ctx.textAlign = 'left';
}

// ============================================================================
// 3. PIXEL TETRIS (10x16 grid with Ghost Piece + 7-bag)
// ============================================================================
const TETROMINOS = [
  { id: 'I', color: '#38BDF8', shape: [[1, 1, 1, 1]] },
  { id: 'O', color: '#F5A623', shape: [[1, 1], [1, 1]] },
  { id: 'T', color: '#A78BFA', shape: [[0, 1, 0], [1, 1, 1]] },
  { id: 'S', color: '#34D399', shape: [[0, 1, 1], [1, 1, 0]] },
  { id: 'Z', color: '#FF5D3A', shape: [[1, 1, 0], [0, 1, 1]] },
  { id: 'J', color: '#60A5FA', shape: [[1, 0, 0], [1, 1, 1]] },
  { id: 'L', color: '#F472B6', shape: [[0, 0, 1], [1, 1, 1]] }
];
const T_COLS = 10;
const T_ROWS = 16;

function nextBag() {
  const bag = TETROMINOS.map((t) => ({ ...t, shape: t.shape.map((r) => [...r]) }));
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function collidesTetris(grid, shape, x, y) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const gx = x + c;
      const gy = y + r;
      if (gx < 0 || gx >= T_COLS || gy >= T_ROWS) return true;
      if (gy >= 0 && grid[gy][gx]) return true;
    }
  }
  return false;
}

function spawnTetrisPiece(st) {
  if (st.bag.length < 2) st.bag.push(...nextBag());
  const next = st.nextPiece || st.bag.shift();
  st.nextPiece = st.bag.shift();
  const px = Math.floor((T_COLS - next.shape[0].length) / 2);
  st.piece = { shape: next.shape, color: next.color, x: px, y: 0 };
  if (collidesTetris(st.grid, st.piece.shape, st.piece.x, st.piece.y)) {
    st.status = 'gameover';
    arcadeSfxV34.playGameOver();
  }
}

function initTetris(status = 'idle') {
  const grid = Array.from({ length: T_ROWS }, () => Array(T_COLS).fill(null));
  const bag = nextBag();
  const st = {
    gameId: 'tetris',
    status,
    score: 0,
    lines: 0,
    won: false,
    grid,
    bag,
    nextPiece: bag.shift(),
    piece: null,
    dropTimer: 0,
    softCooldown: 0,
    flashRows: [],
    flashTimer: 0
  };
  spawnTetrisPiece(st);
  if (status === 'idle') {
    // Seed decorative preview blocks on lower rows
    grid[15][0] = '#34D399'; grid[15][1] = '#34D399'; grid[15][3] = '#38BDF8'; grid[15][4] = '#38BDF8';
    grid[14][3] = '#F5A623'; grid[14][4] = '#F5A623'; grid[15][7] = '#A78BFA'; grid[15][8] = '#A78BFA';
  }
  return st;
}

function lockTetrisPiece(st, onScore) {
  const p = st.piece;
  for (let r = 0; r < p.shape.length; r++) {
    for (let c = 0; c < p.shape[r].length; c++) {
      if (p.shape[r][c] && p.y + r >= 0 && p.y + r < T_ROWS) {
        st.grid[p.y + r][p.x + c] = p.color;
      }
    }
  }
  let cleared = 0;
  for (let r = T_ROWS - 1; r >= 0; r--) {
    if (st.grid[r].every(Boolean)) {
      st.grid.splice(r, 1);
      st.grid.unshift(Array(T_COLS).fill(null));
      cleared += 1;
      r += 1;
    }
  }
  if (cleared > 0) {
    st.lines += cleared;
    const pts = [0, 10, 30, 60, 120][cleared] || 150;
    st.score += pts;
    onScore?.(st.score);
    arcadeSfxV34.playLineClear(cleared);
  } else {
    st.score += 1;
    onScore?.(st.score);
    arcadeSfxV34.playDpad();
  }
  spawnTetrisPiece(st);
}

function stepTetris(st, dt, held, onScore) {
  if (st.status !== 'playing') return;

  const gravity = Math.max(0.16, 0.58 - st.lines * 0.02);
  st.dropTimer += dt * (held.DOWN ? 5.5 : 1);
  if (st.dropTimer >= gravity) {
    st.dropTimer = 0;
    const p = st.piece;
    if (!collidesTetris(st.grid, p.shape, p.x, p.y + 1)) {
      p.y += 1;
    } else {
      lockTetrisPiece(st, onScore);
    }
  }
}

function actionTetris(st, btn, onScore) {
  if (st.status !== 'playing' || !st.piece) return;
  const p = st.piece;

  if (btn === 'LEFT' && !collidesTetris(st.grid, p.shape, p.x - 1, p.y)) {
    p.x -= 1;
  } else if (btn === 'RIGHT' && !collidesTetris(st.grid, p.shape, p.x + 1, p.y)) {
    p.x += 1;
  } else if (btn === 'DOWN' && !collidesTetris(st.grid, p.shape, p.x, p.y + 1)) {
    p.y += 1;
  } else if (btn === 'UP' || btn === 'A') {
    const rot = p.shape[0].map((_, ci) => p.shape.map((row) => row[ci]).reverse());
    const kicks = [0, -1, 1, -2, 2];
    for (const k of kicks) {
      if (!collidesTetris(st.grid, rot, p.x + k, p.y)) {
        p.shape = rot;
        p.x += k;
        arcadeSfxV34.playRotate();
        break;
      }
    }
  } else if (btn === 'B') {
    while (!collidesTetris(st.grid, p.shape, p.x, p.y + 1)) {
      p.y += 1;
      st.score += 1;
    }
    lockTetrisPiece(st, onScore);
    arcadeSfxV34.playDrop();
  }
}

function renderTetris(ctx, st) {
  const cell = 15;
  const ox = 16;
  const oy = 10;

  // Well border
  ctx.fillStyle = '#0D1C15';
  ctx.fillRect(ox, oy, T_COLS * cell, T_ROWS * cell);
  ctx.strokeStyle = 'rgba(200, 255, 232, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(ox - 1, oy - 1, T_COLS * cell + 2, T_ROWS * cell + 2);

  // Locked blocks
  for (let r = 0; r < T_ROWS; r++) {
    for (let c = 0; c < T_COLS; c++) {
      const col = st.grid[r][c];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
    }
  }

  // Ghost + Active piece
  if (st.piece) {
    const p = st.piece;
    let gy = p.y;
    while (!collidesTetris(st.grid, p.shape, p.x, gy + 1)) gy += 1;

    ctx.strokeStyle = 'rgba(200, 255, 232, 0.28)';
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[r].length; c++) {
        if (!p.shape[r][c]) continue;
        ctx.strokeRect(ox + (p.x + c) * cell + 1.5, oy + (gy + r) * cell + 1.5, cell - 3, cell - 3);
      }
    }

    ctx.fillStyle = p.color;
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[r].length; c++) {
        if (!p.shape[r][c]) continue;
        ctx.fillRect(ox + (p.x + c) * cell + 1, oy + (p.y + r) * cell + 1, cell - 2, cell - 2);
      }
    }
  }

  // Side HUD panel
  const sx = 180;
  ctx.fillStyle = 'rgba(200, 255, 232, 0.6)';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('NEXT', sx, 22);
  ctx.strokeStyle = 'rgba(200, 255, 232, 0.18)';
  ctx.strokeRect(sx, 28, 76, 54);
  if (st.nextPiece) {
    const np = st.nextPiece;
    ctx.fillStyle = np.color;
    const pc = 12;
    const px = sx + (76 - np.shape[0].length * pc) / 2;
    const py = 28 + (54 - np.shape.length * pc) / 2;
    np.shape.forEach((row, r) => row.forEach((v, c) => {
      if (v) ctx.fillRect(px + c * pc + 1, py + r * pc + 1, pc - 2, pc - 2);
    }));
  }

  ctx.fillStyle = 'rgba(200, 255, 232, 0.6)';
  ctx.fillText('SCORE', sx, 112);
  ctx.fillStyle = '#C8FFE8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(String(st.score), sx, 130);

  ctx.fillStyle = 'rgba(200, 255, 232, 0.6)';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('LINES', sx, 162);
  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(String(st.lines), sx, 180);
}

// ============================================================================
// 4. MINT SNAKE (16x14 grid, 4-way buffered turn queue)
// ============================================================================
const S_COLS = 16;
const S_ROWS = 14;

function spawnFood(snake) {
  for (let tries = 0; tries < 60; tries++) {
    const fx = Math.floor(Math.random() * S_COLS);
    const fy = Math.floor(Math.random() * S_ROWS);
    if (!snake.some((s) => s.x === fx && s.y === fy)) {
      return { x: fx, y: fy };
    }
  }
  return { x: 2, y: 2 };
}

function initSnake(status = 'idle') {
  const snake = [
    { x: 8, y: 7 },
    { x: 7, y: 7 },
    { x: 6, y: 7 }
  ];
  return {
    gameId: 'snake',
    status,
    score: 0,
    won: false,
    snake,
    dir: { x: 1, y: 0 },
    queue: [],
    food: spawnFood(snake),
    tickAcc: 0
  };
}

function stepSnake(st, dt, held, onScore) {
  if (st.status !== 'playing') return;

  const stepInterval = Math.max(0.085, 0.155 - st.score * 0.0025);
  st.tickAcc += dt;
  if (st.tickAcc < stepInterval) return;
  st.tickAcc = 0;

  if (st.queue.length > 0) {
    st.dir = st.queue.shift();
  }

  const head = st.snake[0];
  const next = { x: head.x + st.dir.x, y: head.y + st.dir.y };

  if (
    next.x < 0 ||
    next.x >= S_COLS ||
    next.y < 0 ||
    next.y >= S_ROWS ||
    st.snake.some((seg) => seg.x === next.x && seg.y === next.y)
  ) {
    st.status = 'gameover';
    arcadeSfxV34.playGameOver();
    return;
  }

  st.snake.unshift(next);
  if (next.x === st.food.x && next.y === st.food.y) {
    st.score += 1;
    onScore?.(st.score);
    st.food = spawnFood(st.snake);
    arcadeSfxV34.playEat();
  } else {
    st.snake.pop();
  }
  void held;
}

function actionSnake(st, btn) {
  if (st.status !== 'playing') return;
  const map = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
  };
  const nextDir = map[btn];
  if (!nextDir) return;
  const lastDir = st.queue.length ? st.queue[st.queue.length - 1] : st.dir;
  if (lastDir.x + nextDir.x === 0 && lastDir.y + nextDir.y === 0) return;
  if (st.queue.length < 2) st.queue.push(nextDir);
}

function renderSnake(ctx, st) {
  const cell = 16;
  const ox = (OLED_W - S_COLS * cell) / 2;
  const oy = 24;

  ctx.fillStyle = '#0D1C15';
  ctx.fillRect(ox, oy, S_COLS * cell, S_ROWS * cell);
  ctx.strokeStyle = 'rgba(200,255,232,0.22)';
  ctx.strokeRect(ox - 1, oy - 1, S_COLS * cell + 2, S_ROWS * cell + 2);

  // Food
  ctx.fillStyle = '#FF5D3A';
  ctx.fillRect(ox + st.food.x * cell + 3, oy + st.food.y * cell + 3, cell - 6, cell - 6);

  // Snake
  st.snake.forEach((seg, idx) => {
    ctx.fillStyle = idx === 0 ? '#C8FFE8' : '#34D399';
    ctx.fillRect(ox + seg.x * cell + 1.5, oy + seg.y * cell + 1.5, cell - 3, cell - 3);
  });

  ctx.fillStyle = '#C8FFE8';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(`SCORE ${String(st.score).padStart(2, '0')}   LEN ${st.snake.length}`, ox, 16);
}

// ============================================================================
// 5. MINT BREAKER
// ============================================================================
function buildBrickWave() {
  const colors = ['#FF5D3A', '#F5A623', '#A78BFA', '#38BDF8', '#34D399'];
  const bricks = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      bricks.push({ x: 14 + c * 36.5, y: 34 + r * 14, w: 32, h: 10, color: colors[r], alive: true });
    }
  }
  return bricks;
}

function initBreaker(status = 'idle') {
  return {
    gameId: 'breaker',
    status,
    score: 0,
    lives: 3,
    wave: 1,
    won: false,
    padX: OLED_W / 2 - 34,
    padW: 68,
    docked: status === 'playing',
    ball: { x: OLED_W / 2, y: OLED_H - 34, vx: 132, vy: -156, r: 4.5 },
    bricks: buildBrickWave()
  };
}

function stepBreaker(st, dt, held, onScore) {
  if (st.status === 'idle') {
    const b = st.ball;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < 10 || b.x > OLED_W - 10) b.vx *= -1;
    if (b.y < 106 || b.y > OLED_H - 36) b.vy *= -1;
    st.padX += ((b.x - st.padW / 2) - st.padX) * 0.16;
    return;
  }
  if (st.status !== 'playing') return;

  if (held.LEFT) st.padX -= 245 * dt;
  if (held.RIGHT) st.padX += 245 * dt;
  st.padX = Math.max(8, Math.min(OLED_W - st.padW - 8, st.padX));

  if (st.docked) {
    st.ball.x = st.padX + st.padW / 2;
    st.ball.y = OLED_H - 32;
    return;
  }

  const b = st.ball;
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  if (b.x - b.r <= 6) { b.x = 6 + b.r; b.vx = Math.abs(b.vx); arcadeSfxV34.playPaddleHit(0.8); }
  if (b.x + b.r >= OLED_W - 6) { b.x = OLED_W - 6 - b.r; b.vx = -Math.abs(b.vx); arcadeSfxV34.playPaddleHit(0.8); }
  if (b.y - b.r <= 24) { b.y = 24 + b.r; b.vy = Math.abs(b.vy); arcadeSfxV34.playPaddleHit(0.95); }

  const py = OLED_H - 24;
  if (b.vy > 0 && b.y + b.r >= py && b.y - b.r <= py + 8 && b.x >= st.padX - 4 && b.x <= st.padX + st.padW + 4) {
    b.y = py - b.r;
    const hitOffset = (b.x - (st.padX + st.padW / 2)) / (st.padW / 2);
    const spd = Math.min(265, Math.hypot(b.vx, b.vy) * 1.015);
    b.vx = hitOffset * 175;
    b.vy = -Math.sqrt(Math.max(120 * 120, spd * spd - b.vx * b.vx));
    arcadeSfxV34.playPaddleHit(1.1);
  }

  for (const br of st.bricks) {
    if (!br.alive) continue;
    if (b.x + b.r >= br.x && b.x - b.r <= br.x + br.w && b.y + b.r >= br.y && b.y - b.r <= br.y + br.h) {
      br.alive = false;
      b.vy *= -1;
      st.score += 1;
      onScore?.(st.score);
      arcadeSfxV34.playBrickHit();
      break;
    }
  }

  if (st.bricks.every((br) => !br.alive)) {
    st.wave += 1;
    st.bricks = buildBrickWave();
    st.docked = true;
    arcadeSfxV34.playVictory();
  }

  if (b.y > OLED_H + 8) {
    st.lives -= 1;
    if (st.lives <= 0) {
      st.status = 'gameover';
      arcadeSfxV34.playGameOver();
    } else {
      st.docked = true;
      arcadeSfxV34.playButtonB();
    }
  }
}

function actionBreaker(st, btn) {
  if (st.status === 'playing' && st.docked && (btn === 'A' || btn === 'UP')) {
    st.docked = false;
    st.ball.vx = (Math.random() > 0.5 ? 1 : -1) * (115 + st.wave * 15);
    st.ball.vy = -(165 + st.wave * 15);
    arcadeSfxV34.playButtonA();
  }
}

function renderBreaker(ctx, st) {
  st.bricks.forEach((br) => {
    if (!br.alive) return;
    ctx.fillStyle = br.color;
    ctx.fillRect(br.x, br.y, br.w, br.h);
  });

  ctx.fillStyle = '#34D399';
  ctx.fillRect(st.padX, OLED_H - 24, st.padW, 8);

  ctx.fillStyle = '#C8FFE8';
  ctx.beginPath();
  ctx.arc(st.ball.x, st.ball.y, st.ball.r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#C8FFE8';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(`SCORE ${st.score}   W${st.wave}`, 14, 18);
  ctx.fillStyle = '#FF5D3A';
  ctx.textAlign = 'right';
  ctx.fillText('♥ '.repeat(Math.max(0, st.lives)).trim(), OLED_W - 14, 18);
  ctx.textAlign = 'left';

  if (st.status === 'playing' && st.docked) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('PRESS [A] TO LAUNCH', OLED_W / 2, OLED_H - 46);
    ctx.textAlign = 'left';
  }
}

// ============================================================================
// 6. BUG DODGE (4-Lane Runner)
// ============================================================================
const D_LANES = 4;

function initDodge(status = 'idle') {
  return {
    gameId: 'dodge',
    status,
    score: 0,
    won: false,
    lane: 1,
    dashTimer: 0,
    spawnAcc: 0,
    items: status === 'idle' ? [{ lane: 0, y: 110, type: 'bug' }, { lane: 2, y: 70, type: 'coin' }] : []
  };
}

function stepDodge(st, dt, held, onScore) {
  if (st.status === 'idle') {
    st.items.forEach((it) => {
      it.y += 85 * dt;
      if (it.y > OLED_H + 16) it.y = 24;
    });
    return;
  }
  if (st.status !== 'playing') return;

  if (st.dashTimer > 0) st.dashTimer -= dt;

  const spawnRate = Math.max(0.28, 0.62 - st.score * 0.006);
  st.spawnAcc += dt;
  if (st.spawnAcc >= spawnRate) {
    st.spawnAcc = 0;
    const lane = Math.floor(Math.random() * D_LANES);
    const isCoin = Math.random() < 0.34;
    st.items.push({ lane, y: 18, type: isCoin ? 'coin' : 'bug' });
  }

  const fallSpeed = 148 + Math.min(160, st.score * 4);
  const playerY = OLED_H - 36;

  for (let i = st.items.length - 1; i >= 0; i--) {
    const it = st.items[i];
    it.y += fallSpeed * dt;

    if (Math.abs(it.y - playerY) < 16 && it.lane === st.lane) {
      if (it.type === 'coin') {
        st.score += 3;
        onScore?.(st.score);
        arcadeSfxV34.playEat();
        st.items.splice(i, 1);
        continue;
      } else if (st.dashTimer <= 0) {
        st.status = 'gameover';
        arcadeSfxV34.playGameOver();
        return;
      }
    }

    if (it.y > OLED_H + 16) {
      if (it.type === 'bug') {
        st.score += 1;
        onScore?.(st.score);
      }
      st.items.splice(i, 1);
    }
  }
  void held;
}

function actionDodge(st, btn) {
  if (st.status !== 'playing') return;
  if (btn === 'LEFT' && st.lane > 0) {
    st.lane -= 1;
  } else if (btn === 'RIGHT' && st.lane < D_LANES - 1) {
    st.lane += 1;
  } else if (btn === 'A' && st.dashTimer <= 0) {
    st.dashTimer = 0.55;
    arcadeSfxV34.playRotate();
  }
}

function renderDodge(ctx, st) {
  const trackX = 36;
  const trackW = OLED_W - 72;
  const laneW = trackW / D_LANES;

  ctx.fillStyle = '#0D1C15';
  ctx.fillRect(trackX, 24, trackW, OLED_H - 32);

  ctx.strokeStyle = 'rgba(200,255,232,0.12)';
  for (let i = 0; i <= D_LANES; i++) {
    const lx = trackX + i * laneW;
    ctx.beginPath();
    ctx.moveTo(lx, 24);
    ctx.lineTo(lx, OLED_H - 8);
    ctx.stroke();
  }

  st.items.forEach((it) => {
    const cx = trackX + it.lane * laneW + laneW / 2;
    if (it.type === 'coin') {
      ctx.fillStyle = '#34D399';
      ctx.fillRect(cx - 7, it.y - 7, 14, 14);
      ctx.fillStyle = '#C8FFE8';
      ctx.fillRect(cx - 2, it.y - 2, 4, 4);
    } else {
      ctx.fillStyle = '#FF5D3A';
      ctx.fillRect(cx - 10, it.y - 8, 20, 16);
      ctx.fillStyle = '#0A140F';
      ctx.fillRect(cx - 5, it.y - 3, 3, 3);
      ctx.fillRect(cx + 2, it.y - 3, 3, 3);
    }
  });

  // Player Chomper/Ship
  const px = trackX + st.lane * laneW + laneW / 2;
  const py = OLED_H - 36;
  ctx.fillStyle = st.dashTimer > 0 ? '#38BDF8' : '#C8FFE8';
  ctx.beginPath();
  ctx.arc(px, py, 10, -Math.PI * 0.3, Math.PI * 1.3);
  ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#C8FFE8';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(`SCORE ${String(st.score).padStart(2, '0')}`, trackX, 16);
  ctx.fillStyle = st.dashTimer > 0 ? '#38BDF8' : '#34D399';
  ctx.textAlign = 'right';
  ctx.fillText(st.dashTimer > 0 ? 'PHASE ON' : 'DASH [A]', trackX + trackW, 16);
  ctx.textAlign = 'left';
}

// ============================================================================
// PUBLIC DISPATCH API FOR CONSOLE SHELL
// ============================================================================
export function createGameState(gameId, status = 'idle') {
  switch (gameId) {
    case 'stack': return initStack(status);
    case 'rally': return initRally(status);
    case 'tetris': return initTetris(status);
    case 'snake': return initSnake(status);
    case 'breaker': return initBreaker(status);
    case 'dodge': return initDodge(status);
    default: return initStack(status);
  }
}

export function stepGameState(st, dt, held, onScore) {
  switch (st.gameId) {
    case 'stack': return stepStack(st, dt, held);
    case 'rally': return stepRally(st, dt, held, onScore);
    case 'tetris': return stepTetris(st, dt, held, onScore);
    case 'snake': return stepSnake(st, dt, held, onScore);
    case 'breaker': return stepBreaker(st, dt, held, onScore);
    case 'dodge': return stepDodge(st, dt, held, onScore);
    default: return;
  }
}

export function triggerGameButton(st, btn, onScore) {
  switch (st.gameId) {
    case 'stack': return actionStack(st, btn, onScore);
    case 'tetris': return actionTetris(st, btn, onScore);
    case 'snake': return actionSnake(st, btn);
    case 'breaker': return actionBreaker(st, btn);
    case 'dodge': return actionDodge(st, btn);
    default: return;
  }
}

export function renderGameScreen(ctx, st, bestScore, timeSec) {
  drawOledBackdrop(ctx);
  switch (st.gameId) {
    case 'stack': renderStack(ctx, st); break;
    case 'rally': renderRally(ctx, st); break;
    case 'tetris': renderTetris(ctx, st); break;
    case 'snake': renderSnake(ctx, st); break;
    case 'breaker': renderBreaker(ctx, st); break;
    case 'dodge': renderDodge(ctx, st); break;
    default: break;
  }
  const cart = ARCADE_CARTRIDGES.find((c) => c.id === st.gameId) || ARCADE_CARTRIDGES[0];
  drawStatusOverlay(ctx, cart, st, bestScore, timeSec);
}
