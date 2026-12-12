// Draw once at print resolution. CSS moves the print gently behind the frame.
function canopy(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const width = (canvas.width = 480)
  const height = (canvas.height = 120)
  let seed = 435
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function branch(x: number, y: number, angle: number, length: number, depth: number) {
    if (!ctx) return
    const u = x + Math.cos(angle) * length
    const v = y + Math.sin(angle) * length
    ctx.lineWidth = Math.max(0.7, length * 0.105)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.stroke()
    if (depth > 0) {
      for (const side of [-1, 1]) {
        branch(
          u,
          v,
          angle + side * (0.25 + random() * 0.64),
          length * (0.61 + random() * 0.25),
          depth - 1,
        )
      }
    } else {
      for (let i = 0; i < 40; i++) {
        ctx.beginPath()
        ctx.ellipse(
          u + (random() - 0.5) * 48,
          v + (random() - 0.5) * 35,
          random() * 6 + 1,
          random() * 2 + 1,
          random() * Math.PI,
          0,
          2 * Math.PI,
        )
        ctx.fill()
      }
    }
  }
  ctx.lineCap = "round"
  ctx.fillStyle = "rgba(0,0,0,.31)"
  branch(330, 143, -1.73, 77, 6)
  branch(317, 82, -2.75, 65, 6)
  branch(326, 49, -0.32, 64, 6)
  branch(-10, 106, -0.67, 77, 6)
  branch(510, 137, -2.35, 60, 5)
  branch(-8, 6, 0.55, 39, 5)
  branch(242, -25, 1.12, 33, 5)

  const mask = ctx.getImageData(0, 0, width, height)
  const threshold = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const palette = getComputedStyle(canvas)
  ctx.clearRect(0, 0, width, height)
  const ink = palette.getPropertyValue("--ink")
  const gold = palette.getPropertyValue("--gold")
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const density = mask.data[(y * width + x) * 4 + 3] / 255
      const level = (threshold[(y % 4) * 4 + (x % 4)] + 0.5) / 16
      if (density < level) continue
      ctx.fillStyle = density < level + 0.21 && density < 0.9 ? gold : ink
      ctx.fillRect(x, y, 1, 1)
    }
}

document.addEventListener("nav", () => {
  const clock = document.querySelector<HTMLElement>(".station time")
  const canvas = document.querySelector<HTMLCanvasElement>("canvas.canopy")
  if (canvas) {
    canopy(canvas)
    const observer = new MutationObserver(() => canopy(canvas))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["saved-theme"],
    })
    window.addCleanup(() => observer.disconnect())
  }
  if (!clock) return
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Shanghai", timeStyle: "medium" })
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const update = () => {
    const label = time.format(new Date())
    if (!clock.children.length)
      clock.replaceChildren(...Array.from(label, () => document.createElement("span")))
    Array.from(clock.children).forEach((digit, i) => {
      if (digit.textContent === label[i]) return
      digit.textContent = label[i]
      if (!reduced.matches)
        digit.animate([{ transform: "rotateX(-85deg)" }, { transform: "rotateX(0deg)" }], 240)
    })
  }
  update()
  const timer = window.setInterval(update, 1000)
  window.addCleanup(() => clearInterval(timer))
})
