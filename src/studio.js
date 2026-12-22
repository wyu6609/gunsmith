import * as THREE from 'three'

// A neutral cyclorama with broad strip lights. Reflections travel across the
// paint and glazing as the camera moves. The small HDR map is generated once.
export function studioMap() {
  const w = 512,
    h = w / 2
  const data = new Float32Array(w * h * 4)
  const soft = (x, a, b) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  for (let j = 0; j < h; j++) {
    const y = Math.sin(Math.PI * ((j + 0.5) / h - 0.5))
    const sky = soft(y, -0.04, 0.66)
    const wall = 0.16 + 0.18 * sky + 0.42 * soft(-y, 0.18, 0.98)
    for (let i = 0; i < w; i++) {
      const theta = 2 * Math.PI * ((i + 0.5) / w - 0.5)
      const x = Math.cos(theta),
        z = Math.sin(theta)
      const panel = (distance, start, end) => 1 - soft(Math.abs(distance), start, end)
      const side =
        panel(y - 0.36 + 0.12 * x, 0.06, 0.235) * (0.2 + 2.95 * panel(x + 0.12, 0.42, 0.81))
      const back = panel(y - 0.64 + 0.15 * z, 0.12, 0.29) * panel(z - 0.12, 0.32, 0.82) * 2.4
      const top = soft(y, 0.73, 0.97) * 1.45
      const rim = panel(y - 0.047, 0.021, 0.062) * (0.2 + 0.5 * panel(z, 0.4, 0.95))
      const floor = panel(y + 0.29, 0.09, 0.24) * panel(x, 0.36, 0.76) * 0.52
      const n = (j * w + i) * 4
      const strip = panel(y - 0.19 - 0.09 * z, 0.009, 0.066) * (1.75 + 1.6 * panel(x, 0.56, 0.91))
      const long = panel(y - 0.58 + 0.15 * x, 0.04, 0.21) * panel(x - 0.38, 0.39, 0.78) * 1.44
      const screen = panel(y - 0.875 + 0.055 * z, 0.031, 0.08) * panel(x - 0.19, 0.2, 0.77) * 1.63
      const power =
        wall + side * 0.61 + back * 0.87 + top * 0.55 + rim + floor + strip + long + screen
      data[n] = power * (1.01 - 0.045 * sky)
      data[n + 1] = power
      data[n + 2] = power * (0.995 + 0.04 * sky)
      data[n + 3] = 1
    }
  }
  const map = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType)
  map.mapping = THREE.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}
