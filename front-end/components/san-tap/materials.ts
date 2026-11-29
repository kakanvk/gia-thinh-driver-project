import * as THREE from "three"

import {
  asphaltTexture,
  concreteTexture,
  disposeTextures,
  grassTexture,
  waterTexture,
} from "./textures"

export const PALETTE = {
  // Mặt sàn
  concrete: 0xc9ccd1,
  concreteLight: 0xd8dbdf,
  asphalt: 0x8f959d,
  asphaltDark: 0x7d838b,
  paver: 0xdcdee1,
  soil: 0x81775d,
  // Cỏ
  grass: 0x8bb365,
  skyHaze: 0xc9dceb,
  grassDark: 0x74ac52,
  grassLight: 0xa8d184,
  // Vạch kẻ
  line: 0xf4f5f6,
  yellow: 0xe3bd3a,
  curbBlack: 0x2c3035,
  curbWhite: 0xf1f2f4,
  // Tường / rào
  wall: 0xe9eaed,
  wallShade: 0xd2d5d9,
  fence: 0xb7bcc3,
  // Nhà
  building: 0xf4f5f7,
  buildingShade: 0xe2e4e8,
  roofShed: 0xcdd5d9,
  roofShedAlt: 0xbcc7cc,
  roofGreen: 0xb9cbbf,
  roofBeige: 0xd9c8b1,
  roofGrey: 0xb8c1c6,
  roofRed: 0xc06a5a,
  glass: 0xa9c9df,
  // Cây
  trunk: 0x8a6a4a,
  leaf: 0x6fb04a,
  leafDark: 0x54923a,
  leafLight: 0x8cc95f,
  // Xe
  carWhite: 0xeff1f2,
  carSilver: 0xc4c8cd,
  carBlack: 0x32363c,
  carRed: 0xbf3a30,
  carBlue: 0x36506b,
  carTeal: 0x3f8f96,
  tyre: 0x2a2d31,
  // Khác
  sign: 0x232830,
  signPost: 0x6a7078,
  cone: 0xef7a2a,
  water: 0x4f93b5,
  windowGlass: 0x3d5a73,
  door: 0x6b5747,
  plinth: 0xb9bcc1,
  headlight: 0xfff6d8,
  taillight: 0xd63a2f,
  helmet: 0xf2c230,
  shirt: 0x2f6fb3,
  skin: 0xd7a27a,
  palmLeaf: 0x5f9b3c,
  palmTrunk: 0x9b8466,
} as const

const solidCache = new Map<number, THREE.MeshStandardMaterial>()
const flatCache = new Map<number, THREE.MeshBasicMaterial>()

/** Vật liệu đổ bóng, tô phẳng kiểu low-poly. Dùng chung theo màu. */
export function solid(color: number) {
  let material = solidCache.get(color)
  if (!material) {
    material = new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: 0.88,
      metalness: 0,
    })
    solidCache.set(color, material)
  }
  return material
}

/** Vật liệu không nhận sáng, dùng cho vạch kẻ / bảng hiệu / chữ. */
export function flat(color: number) {
  let material = flatCache.get(color)
  if (!material) {
    material = new THREE.MeshBasicMaterial({ color })
    flatCache.set(color, material)
  }
  return material
}

const surfaceCache = new Map<string, THREE.MeshStandardMaterial>()
function surface(key: string, factory: () => THREE.MeshStandardMaterial) {
  let material = surfaceCache.get(key)
  if (!material) {
    material = factory()
    surfaceCache.set(key, material)
  }
  return material
}

/** Mặt nhựa đường có hạt đá. UV tính theo mét (ShapeGeometry dùng toạ độ thật). */
export function asphaltSurface() {
  return surface(
    "asphalt",
    () =>
      new THREE.MeshStandardMaterial({
        color: PALETTE.asphalt,
        map: asphaltTexture(),
        roughness: 0.94,
        metalness: 0,
      })
  )
}

/** Bê tông sân sát hạch, chia tấm có khe co giãn. */
export function concreteSurface() {
  return surface(
    "concrete",
    () =>
      new THREE.MeshStandardMaterial({
        color: PALETTE.concreteLight,
        map: concreteTexture(),
        roughness: 0.9,
        metalness: 0,
      })
  )
}

/** Thảm cỏ có mảng đậm nhạt. */
export function grassSurface() {
  return surface(
    "grass",
    () =>
      new THREE.MeshStandardMaterial({
        color: PALETTE.grass,
        map: grassTexture(),
        roughness: 1,
        metalness: 0,
      })
  )
}

/** Mặt nước bóng, phản chiếu bầu trời; texture được trượt offset theo thời gian. */
export function waterSurface() {
  return surface(
    "water",
    () =>
      new THREE.MeshStandardMaterial({
        color: PALETTE.water,
        map: waterTexture(),
        roughness: 0.12,
        metalness: 0.25,
        envMapIntensity: 1.3,
      })
  )
}

/** Kính cửa sổ: tối, bóng, bắt sáng môi trường. */
export function glassSurface() {
  return surface(
    "glass",
    () =>
      new THREE.MeshStandardMaterial({
        color: PALETTE.windowGlass,
        roughness: 0.08,
        metalness: 0.6,
        envMapIntensity: 1.4,
      })
  )
}

/** Sơn xe: hơi bóng, có phản chiếu. */
export function paint(color: number) {
  return surface(
    `paint-${color}`,
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.32,
        metalness: 0.35,
        envMapIntensity: 1.1,
      })
  )
}

/** Vật liệu tự phát sáng nhẹ (đèn xe). */
export function glow(color: number) {
  return surface(
    `glow-${color}`,
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.6,
        roughness: 0.4,
      })
  )
}

export function disposeMaterials() {
  solidCache.forEach((material) => material.dispose())
  flatCache.forEach((material) => material.dispose())
  surfaceCache.forEach((material) => material.dispose())
  solidCache.clear()
  flatCache.clear()
  surfaceCache.clear()
  disposeTextures()
}
