/**
 * Snake Game
 * Vanilla JS — no dependencies
 */

(() => {
  'use strict';

  /* ── Constants ─────────────────────────────────────────────────── */
  const COLS        = 20;
  const ROWS        = 20;
  const CELL        = 20;          // px per cell
  const BASE_SPEED  = 150;         // ms per tick at level 1
  const SPEED_STEP  = 10;          // ms reduction per level
  const MIN_SPEED   = 60;          // floor
  const POINTS_PER_FOOD   = 10;
  const FOOD_PER_LEVEL    = 5;     // food eaten before levelling up

  /* ── DOM refs ───────────────────────────────────────────────────── */
  const canvas      = document.getElementById('game');
  const ctx         = canvas.getContext('2d');
  const scoreEl     = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');
  const levelEl     = document.getElementById('level');
  const overlay     = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMsg  = document.getElementById('overlay-msg');
  const startBtn    = document.getElementById('start-btn');

  /* ── State ──────────────────────────────────────────────────────── */
  let snake, dir, nextDir, food, score, level, foodEaten;
  let highScore = 0;
  let tickTimer  = null;
  let paused     = false;
  let running    = false;

  /* ── Helpers ────────────────────────────────────────────────────── */
  const rand = (n) => Math.floor(Math.random() * n);

  function cellEq(a, b) { return a.x === b.x && a.y === b.y; }

  function spawnFood() {
    let pos;
    do {
      pos = { x: rand(COLS), y: rand(ROWS) };
    } while (snake.some(s => cellEq(s, pos)));
    return pos;
  }

  function currentSpeed() {
    return Math.max(MIN_SPEED, BASE_SPEED - (level - 1) * SPEED_STEP);
  }

  /* ── Init / Reset ───────────────────────────────────────────────── */
  function initGame() {
    const midX = Math.floor(COLS / 2);
    const midY = Math.floor(ROWS / 2);
    snake     = [{ x: midX, y: midY }, { x: midX - 1, y: midY }, { x: midX - 2, y: midY }];
    dir       = { x: 1, y: 0 };
    nextDir   = { x: 1, y: 0 };
    score     = 0;
    level     = 1;
    foodEaten = 0;
    food      = spawnFood();
    paused    = false;
    running   = true;
    updateHUD();
  }

  /* ── Game loop ──────────────────────────────────────────────────── */
  function tick() {
    if (paused || !running) return;

    dir = { ...nextDir };

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // Wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      return gameOver();
    }
    // Self collision
    if (snake.some(s => cellEq(s, head))) {
      return gameOver();
    }

    snake.unshift(head);

    if (cellEq(head, food)) {
      score     += POINTS_PER_FOOD * level;
      foodEaten += 1;
      if (foodEaten >= FOOD_PER_LEVEL) {
        level     += 1;
        foodEaten  = 0;
        reschedule();
      }
      food = spawnFood();
    } else {
      snake.pop();
    }

    if (score > highScore) highScore = score;
    updateHUD();
    draw();
  }

  function reschedule() {
    clearInterval(tickTimer);
    tickTimer = setInterval(tick, currentSpeed());
  }

  function startLoop() {
    clearInterval(tickTimer);
    tickTimer = setInterval(tick, currentSpeed());
  }

  function stopLoop() {
    clearInterval(tickTimer);
    tickTimer = null;
  }

  /* ── Drawing ────────────────────────────────────────────────────── */
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawFood();
    drawSnake();
  }

  function drawGrid() {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth   = 0.5;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, ROWS * CELL);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(COLS * CELL, y * CELL);
      ctx.stroke();
    }
  }

  function drawFood() {
    const x = food.x * CELL;
    const y = food.y * CELL;
    const r = CELL / 2 - 2;
    ctx.save();
    ctx.fillStyle   = '#f87171';
    ctx.shadowColor = '#f8717188';
    ctx.shadowBlur  = 10;
    ctx.beginPath();
    ctx.arc(x + CELL / 2, y + CELL / 2, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnake() {
    snake.forEach((seg, i) => {
      const x = seg.x * CELL + 1;
      const y = seg.y * CELL + 1;
      const w = CELL - 2;

      if (i === 0) {
        // Head
        ctx.save();
        ctx.fillStyle   = '#4ade80';
        ctx.shadowColor = '#4ade8066';
        ctx.shadowBlur  = 8;
        roundRect(ctx, x, y, w, w, 5);
        ctx.fill();
        ctx.restore();

        // Eyes
        drawEyes(seg);
      } else {
        // Body — fade toward tail
        const ratio = 1 - (i / snake.length) * 0.45;
        ctx.fillStyle = `rgba(34, 197, 94, ${ratio})`;
        roundRect(ctx, x, y, w, w, 3);
        ctx.fill();
      }
    });
  }

  function drawEyes(head) {
    const cx = head.x * CELL + CELL / 2;
    const cy = head.y * CELL + CELL / 2;
    const eyeOffset  = 3.5;
    const eyeRadius  = 2;
    let e1, e2;

    if (dir.x === 1)       { e1 = [cx + 3, cy - eyeOffset]; e2 = [cx + 3, cy + eyeOffset]; }
    else if (dir.x === -1) { e1 = [cx - 3, cy - eyeOffset]; e2 = [cx - 3, cy + eyeOffset]; }
    else if (dir.y === -1) { e1 = [cx - eyeOffset, cy - 3]; e2 = [cx + eyeOffset, cy - 3]; }
    else                   { e1 = [cx - eyeOffset, cy + 3]; e2 = [cx + eyeOffset, cy + 3]; }

    ctx.fillStyle = '#0d0d0d';
    [e1, e2].forEach(([ex, ey]) => {
      ctx.beginPath();
      ctx.arc(ex, ey, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* ── HUD ────────────────────────────────────────────────────────── */
  function updateHUD() {
    scoreEl.textContent     = score;
    highScoreEl.textContent = highScore;
    levelEl.textContent     = level;
  }

  /* ── Overlay helpers ────────────────────────────────────────────── */
  function showOverlay(title, msg, btnLabel) {
    overlayTitle.textContent  = title;
    overlayMsg.innerHTML      = msg;
    startBtn.textContent      = btnLabel;
    overlay.classList.add('visible');
  }

  function hideOverlay() {
    overlay.classList.remove('visible');
  }

  /* ── Game over ──────────────────────────────────────────────────── */
  function gameOver() {
    running = false;
    stopLoop();
    draw(); // final frame
    showOverlay(
      'Game Over',
      `Your score: <strong style="color:#4ade80">${score}</strong><br/>High score: <strong style="color:#4ade80">${highScore}</strong>`,
      'Play Again'
    );
  }

  /* ── Input ──────────────────────────────────────────────────────── */
  const keyMap = {
    ArrowUp:    { x:  0, y: -1 },
    ArrowDown:  { x:  0, y:  1 },
    ArrowLeft:  { x: -1, y:  0 },
    ArrowRight: { x:  1, y:  0 },
    w: { x:  0, y: -1 },
    s: { x:  0, y:  1 },
    a: { x: -1, y:  0 },
    d: { x:  1, y:  0 },
    W: { x:  0, y: -1 },
    S: { x:  0, y:  1 },
    A: { x: -1, y:  0 },
    D: { x:  1, y:  0 },
  };

  document.addEventListener('keydown', (e) => {
    // Pause
    if (e.key === 'p' || e.key === 'P') {
      if (!running) return;
      paused = !paused;
      if (paused) {
        stopLoop();
        showOverlay('Paused', 'Game is paused.', 'Resume');
      } else {
        hideOverlay();
        startLoop();
      }
      return;
    }

    const newDir = keyMap[e.key];
    if (!newDir) return;

    // Prevent reversing
    if (newDir.x !== 0 && newDir.x === -dir.x) return;
    if (newDir.y !== 0 && newDir.y === -dir.y) return;

    nextDir = newDir;

    // Prevent page scroll
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }
  });

  /* ── Start button ───────────────────────────────────────────────── */
  startBtn.addEventListener('click', () => {
    hideOverlay();
    if (paused) {
      paused = false;
      startLoop();
    } else {
      initGame();
      draw();
      startLoop();
    }
  });

  /* ── Boot ───────────────────────────────────────────────────────── */
  // Render a static first frame so the canvas isn't blank behind the overlay
  initGame();
  stopLoop();
  draw();
  showOverlay('Snake', 'Use arrow keys or WASD to move.<br/>Eat food to grow and score points!', 'Start Game');
})();
