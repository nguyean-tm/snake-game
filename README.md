# 🐍 Snake Game

A classic Snake game built with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies.

## Features

| Feature | Detail |
|---|---|
| Smooth controls | Arrow keys **or** WASD |
| Pause | Press **P** |
| Levelling | Speed increases every 5 foods eaten |
| Score & High Score | Tracked in-session; persists across rounds |
| Animated snake | Eyes that follow direction, fading body gradient |
| Dark neon theme | Canvas-rendered with glow effects |

## How to play

1. Open `index.html` in any modern browser — nothing to install.
2. Click **Start Game** and use the arrow keys or WASD to steer.
3. Eat the red food to grow and score. Don't hit the walls or yourself!

## Project structure

```
├── index.html   — markup & overlay
├── style.css    — dark neon theme
└── game.js      — all game logic (single IIFE, ~260 lines)
```

## Local dev

Any static file server works:

```bash
npx serve .
# or
python3 -m http.server
```
