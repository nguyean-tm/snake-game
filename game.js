/**
 * Snake – vanilla JS, canvas
 *
 * Grid: 20×20 cells on a 400×400 canvas (each cell = 20 px)
 * Levels: every 5 food eaten the snake speeds up (max level 10)
 */

(() => {
  /* ── DOM ─────────────────────────────────────────────── */
  const canvas      = document.getElementById('game');
  const ctx         = canvas.getContext('2d');
  const scoreEl     = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');
  const levelEl     = document.getElementById('level');
  const overlay     = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlaySub  = document.getElementById('overlay-sub');
  const startBtn    = document.getElementById('start-btn');

  /* ── Constants ───────────────────────────────────────── */
  const COLS  = 20;
  const ROWS  = 20;
  const CELL  = canvas.width / COLS;   // 20 px
  const BASE_INTERVAL = 150;            // ms at level 1
  const SPEED_STEP    = 12;             // ms shaved per level
  const FOOD_PER_LEVEL = 5;
  const MAX_LEVEL      = 10;

  /* ── Palette ─────────────────────────────────────────── */
  const COLOR = {
    bg:         '#161b22',
    grid:       '#1c2128',
    snakeHead:  '#58a6ff',
    snakeBody:  '#388bfd',
    snakeBorder:'#1f6feb',
    food:       '#f78166',
    foodGlow:   '#f7816688',
    text:       '#e6edf3',
  };

  /* ── State ───────────────────────────────────────────── */
  let snake, dir, nextDir, food, score, highScore, level, foodEaten;
  let running = false, paused = false;
  let loopId  = null;
  let lastTime = 0, elapsed = 0;

  highScore = Number(localStorage.getItem('snakeHighScore') || 0);
  highScoreEl.textContent = highScore;

  /* ── Init ────────────────────────────────────────────── */
  function init() {
    snake     = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir       = { x: 1, y: 0 };
    nextDir   = { x: 1, y: 0 };
    score     = 0;
    level     = 1;
    foodEaten = 0;
    scoreEl.textContent = 0;
    levelEl.textContent = 1;
    spawnFood();
  }

  /* ── Food ────────────────────────────────────────────── */
  function spawnFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  /* ── Game loop (timestamp-based, avoids setInterval drift) */
  function loop(ts) {
    if (!running) return;
    if (paused)  { loopId = requestAnimationFrame(loop); return; }

    elapsed += ts - (lastTime || ts);
    lastTime = ts;

    const interval = Math.max(
      BASE_INTERVAL - (level - 1) * SPEED_STEP,
      BASE_INTERVAL - (MAX_LEVEL - 1) * SPEED_STEP
    );

    if (elapsed >= interval) {
      elapsed = 0;
      tick();
    }

    draw();
    loopId = requestAnimationFrame(loop);
  }

  /* ── Tick ────────────────────────────────────────────── */
  function tick() {
    dir = { ...nextDir };

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // Wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      return gameOver();
    }
    // Self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      // Eat
      foodEaten++;
      score += level * 10;
      scoreEl.textContent = score;

      if (score > highScore) {
        highScore = score;
        highScoreEl.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
      }

      if (foodEaten % FOOD_PER_LEVEL === 0 && level < MAX_LEVEL) {
        level++;
        levelEl.textContent = level;
      }

      spawnFood();
    } else {
      snake.pop();
    }
  }

  /* ── Draw ────────────────────────────────────────────── */
  function draw() {
    // Background
    ctx.fillStyle = COLOR.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = COLOR.grid;
    ctx.lineWidth   = 0.5;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELL, 0);
      ctx.lineTo(c * CELL, canvas.height);
      ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * CELL);
      ctx.lineTo(canvas.width, r * CELL);
      ctx.stroke();
    }

    // Food (with glow)
    ctx.save();
    ctx.shadowColor  = COLOR.foodGlow;
    ctx.shadowBlur   = 12;
    ctx.fillStyle    = COLOR.food;
    ctx.beginPath();
    const fx = food.x * CELL + CELL / 2;
    const fy = food.y * CELL + CELL / 2;
    ctx.arc(fx, fy, CELL / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Snake
    snake.forEach((seg, i) => {
      const isHead = i === 0;
      const pad    = isHead ? 1 : 2;

      ctx.fillStyle   = isHead ? COLOR.snakeHead : COLOR.snakeBody;
      ctx.strokeStyle = COLOR.snakeBorder;
      ctx.lineWidth   = 1;

      const r = 4;
      const x = seg.x * CELL + pad;
      const y = seg.y * CELL + pad;
      const w = CELL - pad * 2;
      const h = CELL - pad * 2;

      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h,     x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y,         x + r, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eyes on head
      if (isHead) {
        ctx.fillStyle = COLOR.bg;
        const eyeR   = 2.5;
        const eyeOff = 4;
        // Determine eye positions relative to direction
        let e1, e2;
        if (dir.x === 1)  { e1 = {x: fx - 4 + CELL/2 - 2, y: fy - eyeOff}; e2 = {x: fx - 4 + CELL/2 - 2, y: fy + eyeOff}; }
        else if (dir.x === -1) { e1 = {x: fx + 4 - CELL/2 + 2, y: fy - eyeOff}; e2 = {x: fx + 4 - CELL/2 + 2, y: fy + eyeOff}; }
        else if (dir.y === 1)  { e1 = {x: fx - eyeOff, y: fy - 4 + CELL/2 - 2}; e2 = {x: fx + eyeOff, y: fy - 4 + CELL/2 - 2}; }
        else                   { e1 = {x: fx - eyeOff, y: fy + 4 - CELL/2 + 2}; e2 = {x: fx + eyeOff, y: fy + 4 - CELL/2 + 2}; }

        const hx = seg.x * CELL + CELL / 2;
        const hy = seg.y * CELL + CELL / 2;
        let ex1, ey1, ex2, ey2;
        if (dir.x === 1)  { ex1 = hx + 3; ey1 = hy - eyeOff; ex2 = hx + 3; ey2 = hy + eyeOff; }
        else if (dir.x === -1) { ex1 = hx - 3; ey1 = hy - eyeOff; ex2 = hx - 3; ey2 = hy + eyeOff; }
        else if (dir.y === 1)  { ex1 = hx - eyeOff; ey1 = hy + 3; ex2 = hx + eyeOff; ey2 = hy + 3; }
        else                   { ex1 = hx - eyeOff; ey1 = hy - 3; ex2 = hx + eyeOff; ey2 = hy - 3; }

        ctx.beginPath(); ctx.arc(ex1, ey1, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex2, ey2, eyeR, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  /* ── Game over ───────────────────────────────────────── */
  function gameOver() {
    running = false;
    cancelAnimationFrame(loopId);
    draw();

    overlayTitle.textContent = '💀 Game Over';
    overlaySub.textContent   = `Score: ${score}  ·  High score: ${highScore}`;
    startBtn.textContent     = 'Play Again';
    overlay.classList.remove('hidden');
  }

  /* ── Start ───────────────────────────────────────────── */
  function startGame() {
    init();
    running  = true;
    paused   = false;
    lastTime = 0;
    elapsed  = 0;
    overlay.classList.add('hidden');
    loopId = requestAnimationFrame(loop);
  }

  /* ── Input ───────────────────────────────────────────── */
  document.addEventListener('keydown', e => {
    switch (e.key) {
      case 'ArrowUp':    case 'w': case 'W':
        if (dir.y !== 1)  nextDir = { x: 0, y: -1 }; break;
      case 'ArrowDown':  case 's': case 'S':
        if (dir.y !== -1) nextDir = { x: 0, y:  1 }; break;
      case 'ArrowLeft':  case 'a': case 'A':
        if (dir.x !== 1)  nextDir = { x: -1, y: 0 }; break;
      case 'ArrowRight': case 'd': case 'D':
        if (dir.x !== -1) nextDir = { x:  1, y: 0 }; break;
      case 'p': case 'P':
        if (running) {
          paused = !paused;
          if (!paused) { lastTime = 0; }
        }
        break;
    }
  });

  startBtn.addEventListener('click', startGame);

  // Draw idle state
  init();
  draw();
})();
