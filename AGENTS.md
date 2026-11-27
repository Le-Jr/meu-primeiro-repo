# Project: falling ball 3D

## Stack
- Plain HTML, CSS and JavaScript (ES modules), no build step
- Files: index.html, style.css, script.js
- Three.js 0.160.0 from a CDN, loaded with an import map
  (`three` and `three/addons/`), nothing else
- Run with a local server: `npx serve .` (modules do not load from file://)

## Code
- Code, names and comments in English
- Physics in plain functions (`step`, `reset`) that do not touch Three.js
- Drawing in a separate `render` function
- Fixed time step: dt = 1/120 s, with an accumulator
- No magic numbers: constants at the top (GRAVITY, START_HEIGHT, DT)

## Screen
- Text on screen in Brazilian Portuguese
- Follow the Tupinicode look:
  - background #071A14, panels #0D3B2E, text #F5F7EF
  - main green #00FF6A for highlights, secondary green #00C653
  - orange #FFB347 as the single accent (the ball)
  - Inter for text, JetBrains Mono for numbers and labels (Google Fonts)
  - ">_" before panel titles, thin green borders on panels and buttons

## Rules
- Follow spec.md exactly
- Motion must come from the physics, never from an animation curve
- Conventional Commits
