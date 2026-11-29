import * as THREE from "three"

import { box, cylGeo, mesh, sphereGeo } from "./geo"
import { glassSurface, glow, paint, PALETTE, solid } from "./materials"

/** Bánh xe nằm ngang theo trục Z (xe chạy dọc trục X). */
function wheel(radius: number, width: number, x: number, z: number) {
  const tyre = mesh(cylGeo(radius, radius, width, 12), solid(PALETTE.tyre), x, radius, z)
  tyre.rotation.x = Math.PI / 2
  tyre.castShadow = true
  return tyre
}

export interface CarOptions {
  color?: number
  /** Xe tập lái: có biển "TẬP LÁI" trên nóc. */
  trainer?: boolean
}

/**
 * Xe con low-poly dài ~4.3 m, đầu xe hướng +X.
 * Gốc toạ độ ở mặt đất, giữa xe.
 */
export function car({ color = PALETTE.carWhite, trainer = false }: CarOptions = {}) {
  const group = new THREE.Group()
  const body = paint(color)
  const glass = glassSurface()
  const dark = solid(PALETTE.carBlack)

  const lower = box(4.3, 0.62, 1.78, body, 0, 0.64, 0)
  lower.castShadow = true
  group.add(lower)
  // Nắp capo và cốp hơi thấp hơn khoang lái.
  group.add(box(1.1, 0.12, 1.7, body, 1.55, 1.0, 0))
  group.add(box(0.7, 0.1, 1.7, body, -1.75, 1.0, 0))
  const cabin = box(2.15, 0.6, 1.6, glass, -0.15, 1.24, 0)
  cabin.castShadow = true
  group.add(cabin)
  group.add(box(1.75, 0.1, 1.5, body, -0.2, 1.58, 0))
  // Cột A/B giữ màu thân xe.
  group.add(box(0.12, 0.58, 1.62, body, -0.15, 1.24, 0))
  // Cản trước/sau và đèn.
  group.add(box(0.12, 0.3, 1.8, dark, 2.16, 0.45, 0))
  group.add(box(0.12, 0.3, 1.8, dark, -2.16, 0.45, 0))
  group.add(box(0.06, 0.16, 0.38, glow(PALETTE.headlight), 2.16, 0.78, 0.6))
  group.add(box(0.06, 0.16, 0.38, glow(PALETTE.headlight), 2.16, 0.78, -0.6))
  group.add(box(0.06, 0.14, 0.34, glow(PALETTE.taillight), -2.16, 0.8, 0.62))
  group.add(box(0.06, 0.14, 0.34, glow(PALETTE.taillight), -2.16, 0.8, -0.62))

  group.add(wheel(0.36, 0.26, 1.35, 0.82), wheel(0.36, 0.26, 1.35, -0.82))
  group.add(wheel(0.36, 0.26, -1.35, 0.82), wheel(0.36, 0.26, -1.35, -0.82))

  if (trainer) {
    group.add(box(0.55, 0.32, 1.1, solid(PALETTE.helmet), -0.25, 1.8, 0))
    group.add(box(0.57, 0.08, 1.12, solid(PALETTE.carRed), -0.25, 1.68, 0))
  }
  return group
}

/** Xe tải nhỏ hạng C1, đầu xe hướng +X. */
export function truck(color: number = PALETTE.carBlue) {
  const group = new THREE.Group()
  const cabinMaterial = paint(color)
  const cab = box(1.7, 1.75, 2.05, cabinMaterial, 2.35, 1.42, 0)
  cab.castShadow = true
  group.add(cab)
  group.add(box(0.08, 0.7, 1.8, glassSurface(), 3.21, 1.82, 0))
  group.add(box(0.06, 0.16, 0.36, glow(PALETTE.headlight), 3.22, 0.8, 0.72))
  group.add(box(0.06, 0.16, 0.36, glow(PALETTE.headlight), 3.22, 0.8, -0.72))
  const bed = box(4.2, 1.6, 2.15, solid(PALETTE.carSilver), -0.75, 1.55, 0)
  bed.castShadow = true
  group.add(bed)
  group.add(box(6.2, 0.22, 1.7, solid(PALETTE.carBlack), 0.3, 0.6, 0))
  group.add(box(0.55, 0.32, 1.1, solid(PALETTE.helmet), 2.35, 2.47, 0))
  ;[2.35, -1.2, -2.2].forEach((x) => {
    group.add(wheel(0.45, 0.32, x, 0.95), wheel(0.45, 0.32, x, -0.95))
  })
  return group
}

/** Xe máy kèm người lái, đầu xe hướng +X. */
export function motorbike(color: number = PALETTE.carRed, rider = true) {
  const group = new THREE.Group()
  const thin = (radius: number, x: number) => {
    const tyre = mesh(cylGeo(radius, radius, 0.1, 10), solid(PALETTE.tyre), x, radius, 0)
    tyre.rotation.x = Math.PI / 2
    tyre.castShadow = true
    return tyre
  }
  group.add(thin(0.3, 0.65), thin(0.3, -0.65))
  const frame = box(1.25, 0.32, 0.3, paint(color), 0, 0.6, 0)
  frame.castShadow = true
  group.add(frame)
  group.add(box(0.6, 0.12, 0.32, solid(PALETTE.carBlack), -0.2, 0.82, 0))
  group.add(box(0.1, 0.1, 0.62, solid(PALETTE.signPost), 0.55, 1.05, 0))
  if (!rider) return group
  // Người lái.
  const torso = box(0.36, 0.62, 0.42, solid(PALETTE.shirt), -0.12, 1.2, 0)
  torso.rotation.z = -0.18
  torso.castShadow = true
  group.add(torso)
  group.add(mesh(sphereGeo(0.17, 10), solid(PALETTE.helmet), -0.02, 1.66, 0))
  group.add(box(0.48, 0.14, 0.12, solid(PALETTE.shirt), 0.18, 1.32, 0.2))
  group.add(box(0.48, 0.14, 0.12, solid(PALETTE.shirt), 0.18, 1.32, -0.2))
  return group
}
