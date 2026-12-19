import { useEffect, useRef } from 'react'

// Stable star field, solar halo, scan lines and a finely graduated orbit.
// Redraw only on resize. The depth mesh in front owns all per-frame work.
export default function Sky() {
  const ref = useRef()
  useEffect(() => {
    const canvas = ref.current
    function draw() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        d = Math.min(devicePixelRatio, 1.6)
      if (!w || !h) return
      canvas.width = w * d
      canvas.height = h * d
      const c = canvas.getContext('2d')
      c.scale(d, d)
      let seed = 42
      function random() {
        seed = (seed * 16807) % 2147483647
        return seed / 2147483647
      }
      const x = w * 0.736,
        y = h * 0.427,
        r = Math.min(w * 0.123, h * 0.208)
      c.fillStyle = '#080808'
      c.fillRect(0, 0, w, h)
      const gradient = c.createRadialGradient(x, y, r * 0.2, x, y, r * 2.65)
      ;['#92d41e', '#547815', '#283909', '#101509', '#080808'].forEach((v, i) =>
        gradient.addColorStop([0, 0.32, 0.46, 0.7, 1][i], v),
      )
      c.fillStyle = gradient
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < (w * h) / 990; i++) {
        const a = random() * w,
          b = random() * 0.82 * h
        const radius = random() ** 6 * 1.1 + 0.3
        c.globalAlpha = (0.2 + random() * 0.75) * Math.min(1, (a / w) * 1.6)
        c.beginPath()
        c.arc(a, b, radius * 0.72, 0, Math.PI * 2)
        c.fillStyle = i % 4 ? '#cef28f' : '#fcfff2'
        c.fill()
      }
      c.globalAlpha = 1
      const arc = (size, start, end, color) => {
        c.strokeStyle = color
        c.beginPath()
        c.arc(x, y, r * size, start, end)
        c.stroke()
      }
      c.lineWidth = 0.65
      arc(1.35, 0, Math.PI * 2, '#a3ff1257')
      arc(1.94, 0, Math.PI * 2, '#b7fc631f')
      for (let i = 0; i < 180; i++) {
        const a = (Math.PI * 2 * i) / 180
        arc(1.34, a, a + 0.0015, '#baff6359')
      }
      for (const [angle, dist] of [
        [-2.48, 1.35],
        [-0.42, 1.94],
        [-1, 1.35],
        [3.05, 1.94],
      ]) {
        const ax = x + Math.cos(angle) * r * dist,
          ay = y + Math.sin(angle) * r * dist
        c.fillStyle = '#ceff83'
        c.fillRect(ax - 4, ay, 9, 1)
        c.fillRect(ax, ay - 4, 1, 9)
      }
      c.save()
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.clip()
      const sun = c.createLinearGradient(0, y - r, 0, y + r)
      sun.addColorStop(0, '#daff83')
      sun.addColorStop(0.42, '#aaff13')
      sun.addColorStop(1, '#659b0c')
      c.fillStyle = sun
      c.fillRect(x - r, y - r, r * 2, r * 2)
      for (let k = 0; k < 105; k++) {
        c.fillStyle = 'rgba(20,40,0,' + (0.15 + (0.65 * k) / 105) + ')'
        c.fillRect(x - r, y - r + (2 * r * k) / 105, r * 2, 0.3 + (Math.pow(k / 105, 2.4) * r) / 56)
      }
      c.restore()
      const pixels = c.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < pixels.data.length; i += 4) {
        const fuzz = (random() - 0.5) * Math.min(36, 3 + pixels.data[i + 1] * 0.5)
        for (let j = 0; j < 3; j++) pixels.data[i + j] += fuzz
      }
      c.putImageData(pixels, 0, 0)
    }
    const resize = new ResizeObserver(draw)
    resize.observe(canvas)
    return () => resize.disconnect()
  }, [])
  return <canvas className="sky" ref={ref} />
}
