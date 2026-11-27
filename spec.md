# Falling ball 3D

## Phenomenon
- Gravity pulls the ball down and makes it faster every instant
- Without air, every second the speed grows by 10 m/s
- The distance fallen grows faster and faster (it is not constant)

## Proposal
- A 3D scene: a ball dropped from 20 m above a floor
- The student orbits the camera to look from any side
- A trail of marks, one every 0.1 s, shows the gaps growing
- A panel shows time, speed, distance fallen and height

## Model
- g = 10 m/s², always down; no air
- Every step (dt = 1/120 s):
  - velocity += g * dt
  - height -= velocity * dt
- Ground: when height <= 0, set height = 0 and stop
- 1 unit in the scene = 1 meter

## Controls
- Buttons: "Soltar", "Pausar"/"Continuar", "Reiniciar"
- Toggle: "Câmera lenta" (time runs at 0.25x, same physics)
- Toggle: "Rastro" (show or hide the 0.1 s marks)
- Panel: tempo (s), velocidade (m/s), distância caída (m), altura (m)
- Height poles every 5 m with labels (0, 5, 10, 15, 20 m)
- Mouse or finger: orbit and zoom the camera

## Simplifications
- No air resistance; the ball does not bounce or spin
- Flat floor; g constant
- Values on screen with 2 decimals

## Tests (g = 10 m/s², tolerance ±0.1)
- [ ] After 1 s: about 10 m/s and 5 m fallen
- [ ] After 2 s: about 20 m/s and 20 m fallen: the ball lands
- [ ] Trail: each gap is bigger than the one before
- [ ] Slow motion: same numbers at the same simulated time
- [ ] "Reiniciar" puts everything back to the start
