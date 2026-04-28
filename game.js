(() => {
  'use strict';

  // -- Config ---------------------------------------------------------------
  const COLS        = 20;
  const ROWS        = 20;
  const CELL        = 20;       // px per cell
  const TICK_MS     = 130;      // base speed
  const SPEED_STEP  = 5;        // ms faster every 5 points
  const COLORS = {
    head:   '#4ade80',
    body:   '#16a34a',
    food:   '#f87171',
    grid:   '#1a1a1a',
    bg:     '#111111',
  };

  // -- State ----------------------------------------------------------------
  const canvas  = document.getElementById('canvas');
  const ctx     = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl  = document.getElementById('best');
  const msgEl   = document.getElementById('msg');
  const overEl  = document.getElementById('over');

  let snake, dir, nextDir, food, score, best, tickMs, loopId, running;

  // -- Helpers --------------------------------------------------------------
  const rand = (n) => Math.floor(Math.random() * n);

  function spawnFood() {
    let pos;
    do {
      pos = { x: rand(COLS), y: rand(ROWS) };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    return pos;
  }

  function reset() {
    const cx = Math.floor(COLS / 2);
    const cy = Math.floor(ROWS / 2);
    snake   = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
    dir     = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score   = 0;
    tickMs  = TICK_MS;
    food    = spawnFood();
    scoreEl.textContent = 0;
  }

  // -- Draw -----------------------------------------------------------------
  function draw() {
    // background
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // grid lines
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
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

    // food -- pulsing circle
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 200);
    const fr = CELL * 0.35 + pulse * 2;
    ctx.fillStyle = COLORS.food;
    ctx.beginPath();
    ctx.arc(
      food.x * CELL + CELL / 2,
      food.y * CELL + CELL / 2,
      fr, 0, Math.PI * 2
    );
    ctx.fill();

    // snake
    snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? COLORS.head : COLORS.body;
      ctx.beginPath();
      ctx.roundRect(
        seg.x * CELL + 1,
        seg.y * CELL + 1,
        CELL - 2,
        CELL - 2,
        i === 0 ? 6 : 3
      );
      ctx.fill();
    });

    // eyes on head
    const head = snake[0];
    ctx.fillStyle = '#0d0d0d';
    const ex = head.x * CELL + CELL / 2;
    const ey = head.y * CELL + CELL / 2;
    eyeOffsets().forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.arc(ex + ox, ey + oy, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function eyeOffsets() {
    if (dir.x === 1)  return [[ 3, -3], [ 3,  3]];
    if (dir.x === -1) return [[-3, -3], [-3,  3]];
    if (dir.y === -1) return [[-3, -3], [ 3, -3]];
    return [[-3, 3], [3, 3]];
  }

  // -- Game Loop ------------------------------------------------------------
  function tick() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      return gameOver();
    }
    // self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = score;
      if (score > best) { best = score; bestEl.textContent = best; }
      food   = spawnFood();
      tickMs = Math.max(60, TICK_MS - Math.floor(score / SPEED_STEP) * 5);
    } else {
      snake.pop();
    }

    draw();
    loopId = setTimeout(tick, tickMs);
  }

  function gameOver() {
    running = false;
    clearTimeout(loopId);
    overEl.classList.remove('hidden');
    ctx.fillStyle = 'rgba(239,68,68,0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function startGame() {
    if (running) return;
    running = true;
    msgEl.classList.add('hidden');
    overEl.classList.add('hidden');
    reset();
    loopId = setTimeout(tick, tickMs);
  }

  // -- Input ----------------------------------------------------------------
  const KEY_DIR = {
    ArrowUp:    { x: 0,  y: -1 },
    ArrowDown:  { x: 0,  y:  1 },
    ArrowLeft:  { x: -1, y:  0 },
    ArrowRight: { x: 1,  y:  0 },
    w: { x: 0,  y: -1 },
    s: { x: 0,  y:  1 },
    a: { x: -1, y:  0 },
    d: { x: 1,  y:  0 },
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { startGame(); return; }
    const d = KEY_DIR[e.key];
    if (!d) return;
    e.preventDefault();
    if (d.x === -dir.x && d.y === -dir.y) return; // no 180 reversal
    nextDir = d;
  });

  // -- Boot -----------------------------------------------------------------
  best    = 0;
  running = false;
  reset();
  draw();
  msgEl.classList.remove('hidden');
})();
