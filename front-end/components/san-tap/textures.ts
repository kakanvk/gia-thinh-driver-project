import * as THREE from "three"

/**
 * Texture procedural vẽ bằng canvas — không cần tải file ảnh.
 * Quy ước UV: 1 đơn vị UV = 1 mét, nên `repeat = 1 / kích thước ô (m)`.
 */

function seeded(initial: number) {
  let seed = initial
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function canvasTexture(
  size: number,
  tileMeters: number,
  draw: (ctx: CanvasRenderingContext2D, size: number, random: () => number) => void,
  seed: number
) {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  if (ctx) draw(ctx, size, seeded(seed))
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(1 / tileMeters, 1 / tileMeters)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  return texture
}

/** Rải các chấm nhỏ có thể lặp liền mạch (vẽ thêm bản sao ở mép). */
function speckle(
  ctx: CanvasRenderingContext2D,
  size: number,
  random: () => number,
  count: number,
  radius: [number, number],
  color: (r: number) => string
) {
  for (let i = 0; i < count; i += 1) {
    const x = random() * size
    const y = random() * size
    const r = radius[0] + random() * (radius[1] - radius[0])
    ctx.fillStyle = color(random())
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox < -r || x + ox > size + r || y + oy < -r || y + oy > size + r) continue
        ctx.beginPath()
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
}

const cache = new Map<string, THREE.Texture>()
function cached(key: string, factory: () => THREE.Texture) {
  let texture = cache.get(key)
  if (!texture) {
    texture = factory()
    cache.set(key, texture)
  }
  return texture
}

/** Nhựa đường: hạt đá li ti + vệt loang nhẹ. Màu gần trắng để nhân với màu vật liệu. */
export function asphaltTexture() {
  return cached("asphalt", () =>
    canvasTexture(
      512,
      14,
      (ctx, size, random) => {
        ctx.fillStyle = "#f2f2f2"
        ctx.fillRect(0, 0, size, size)
        speckle(ctx, size, random, 26, [40, 110], (r) => `rgba(${r > 0.5 ? 255 : 200},${r > 0.5 ? 255 : 200},${r > 0.5 ? 255 : 205},0.06)`)
        speckle(ctx, size, random, 5200, [0.6, 1.6], (r) => {
          const v = Math.round(185 + r * 70)
          return `rgba(${v},${v},${v},0.55)`
        })
      },
      11
    )
  )
}

/** Bê tông sân sát hạch: các tấm 4×4 m có khe co giãn và vết loang. */
export function concreteTexture() {
  return cached("concrete", () =>
    canvasTexture(
      512,
      8,
      (ctx, size, random) => {
        ctx.fillStyle = "#f6f6f5"
        ctx.fillRect(0, 0, size, size)
        // Mỗi tấm có sắc độ hơi khác nhau.
        const half = size / 2
        for (let gx = 0; gx < 2; gx += 1) {
          for (let gy = 0; gy < 2; gy += 1) {
            const v = Math.round(240 + random() * 10)
            ctx.fillStyle = `rgb(${v},${v},${v - 2})`
            ctx.fillRect(gx * half, gy * half, half, half)
          }
        }
        speckle(ctx, size, random, 18, [30, 80], () => "rgba(200,198,190,0.10)")
        speckle(ctx, size, random, 2600, [0.5, 1.2], (r) => {
          const v = Math.round(200 + r * 55)
          return `rgba(${v},${v},${v},0.45)`
        })
        ctx.strokeStyle = "rgba(130,134,140,0.3)"
        ctx.lineWidth = 2
        for (const p of [0, half, size]) {
          ctx.beginPath()
          ctx.moveTo(p, 0)
          ctx.lineTo(p, size)
          ctx.moveTo(0, p)
          ctx.lineTo(size, p)
          ctx.stroke()
        }
      },
      23
    )
  )
}

/** Cỏ: nhiều mảng xanh đậm/nhạt chồng lên nhau và các sợi cỏ nhỏ. */
export function grassTexture() {
  return cached("grass", () =>
    canvasTexture(
      512,
      18,
      (ctx, size, random) => {
        ctx.fillStyle = "#ecf3e4"
        ctx.fillRect(0, 0, size, size)
        speckle(ctx, size, random, 40, [30, 90], (r) =>
          r > 0.5 ? "rgba(255,255,230,0.20)" : "rgba(150,175,120,0.16)"
        )
        speckle(ctx, size, random, 220, [6, 18], (r) =>
          r > 0.5 ? "rgba(255,255,220,0.18)" : "rgba(120,150,95,0.16)"
        )
        speckle(ctx, size, random, 6000, [0.6, 1.5], (r) =>
          r > 0.55 ? "rgba(255,255,235,0.40)" : "rgba(110,140,80,0.35)"
        )
      },
      37
    )
  )
}

/** Mặt nước: gợn sóng ngang, có thể trượt offset để tạo cảm giác nước chảy. */
export function waterTexture() {
  return cached("water", () =>
    canvasTexture(
      256,
      24,
      (ctx, size, random) => {
        ctx.fillStyle = "#e8f2f6"
        ctx.fillRect(0, 0, size, size)
        for (let i = 0; i < 140; i += 1) {
          const x = random() * size
          const y = random() * size
          const length = 10 + random() * 36
          ctx.strokeStyle = random() > 0.5 ? "rgba(255,255,255,0.55)" : "rgba(150,185,205,0.35)"
          ctx.lineWidth = 1 + random() * 1.5
          for (const ox of [-size, 0, size]) {
            ctx.beginPath()
            ctx.moveTo(x + ox, y)
            ctx.quadraticCurveTo(x + ox + length / 2, y - 2, x + ox + length, y)
            ctx.stroke()
          }
        }
      },
      51
    )
  )
}

/** Môi trường bầu trời (equirect) để vật liệu có phản chiếu: trời xanh, chân trời sáng, đất xanh. */
export function skyEnvironmentTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 128)
    gradient.addColorStop(0, "#5f9bd6")
    gradient.addColorStop(0.42, "#b9d7ef")
    gradient.addColorStop(0.5, "#f4f1e6")
    gradient.addColorStop(0.53, "#9fb88a")
    gradient.addColorStop(1, "#5c7a4a")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 128)
    // Vầng mặt trời mờ giúp kính và nước có điểm sáng.
    const sun = ctx.createRadialGradient(80, 30, 0, 80, 30, 26)
    sun.addColorStop(0, "rgba(255,250,235,1)")
    sun.addColorStop(1, "rgba(255,250,235,0)")
    ctx.fillStyle = sun
    ctx.fillRect(0, 0, 256, 128)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function disposeTextures() {
  cache.forEach((texture) => texture.dispose())
  cache.clear()
}
