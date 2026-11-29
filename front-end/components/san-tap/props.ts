import * as THREE from "three"

import {
  ACROSS_ROAD_TREE_SPOTS,
  PERIMETER_TREE_SPOTS,
  sitePointFromGrid,
  TRAFFIC_ISLAND_TREE_SPOTS,
} from "./data/site-layout"
import { cylGeo, mesh } from "./geo"
import { car, motorbike, truck } from "./vehicles"
import { PALETTE, solid } from "./materials"

const trunkGeo = cylGeo(0.18, 0.3, 2, 6)
const blobGeo = new THREE.IcosahedronGeometry(1.35, 1)
const blobSmallGeo = new THREE.IcosahedronGeometry(0.95, 1)
const bushGeo = new THREE.IcosahedronGeometry(0.7, 1)
const palmTrunkGeo = cylGeo(0.16, 0.22, 1.5, 6)
const palmLeafGeo = new THREE.BoxGeometry(2.6, 0.06, 0.55)
palmLeafGeo.translate(1.3, 0, 0)
const coconutGeo = new THREE.IcosahedronGeometry(0.17, 0)
const postGeo = cylGeo(0.2, 0.2, 1.32, 8)
const postBandGeo = cylGeo(0.23, 0.23, 0.26, 8)

const trunkMat = solid(PALETTE.trunk)
const leafMat = solid(PALETTE.leaf)
const leafDarkMat = solid(PALETTE.leafDark)
const leafLightMat = solid(PALETTE.leafLight)
const palmLeafMat = solid(PALETTE.palmLeaf)
const palmTrunkMat = solid(PALETTE.palmTrunk)
const postMat = solid(PALETTE.carRed)
const postBandMat = solid(PALETTE.curbWhite)

function seededRandom(initialSeed: number) {
  let seed = initialSeed
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
}

/** Cây tán tròn: 3–4 khối lá chồng lệch nhau cho tán có hình khối tự nhiên. */
function tree(random: () => number, scale = 1) {
  const group = new THREE.Group()
  const size = scale * (0.85 + random() * 0.4)
  const trunk = mesh(trunkGeo, trunkMat, 0, 1, 0)
  trunk.castShadow = true
  group.add(trunk)

  const tone = random()
  const foliage = tone > 0.66 ? leafDarkMat : tone > 0.33 ? leafMat : leafLightMat
  const accent = tone > 0.5 ? leafLightMat : leafDarkMat
  const top = mesh(blobGeo, foliage, 0, 2.7, 0)
  top.scale.set(1.05, 0.88, 1.05)
  const blobs = [top]
  const lobes = 2 + Math.floor(random() * 2)
  for (let index = 0; index < lobes; index += 1) {
    const angle = (index / lobes) * Math.PI * 2 + random()
    const lobe = mesh(
      blobSmallGeo,
      index === 0 ? accent : foliage,
      Math.cos(angle) * 0.8,
      2.3 + random() * 1.1,
      Math.sin(angle) * 0.8
    )
    lobe.scale.setScalar(0.8 + random() * 0.4)
    blobs.push(lobe)
  }
  blobs.forEach((blob) => {
    blob.castShadow = true
    blob.receiveShadow = true
    group.add(blob)
  })
  group.scale.setScalar(size)
  group.rotation.y = random() * Math.PI
  return group
}

/** Cây dừa — đặc trưng miền Tây: thân cong nhẹ, tán lá rủ. */
function palm(random: () => number, scale = 1) {
  const group = new THREE.Group()
  const lean = (random() - 0.5) * 0.5
  const segments = 4
  let x = 0
  let y = 0
  for (let index = 0; index < segments; index += 1) {
    const piece = mesh(palmTrunkGeo, palmTrunkMat, x, y + 0.75, 0)
    piece.rotation.z = -lean * (index / segments)
    piece.castShadow = true
    group.add(piece)
    x += Math.sin(lean * (index / segments)) * 1.5
    y += 1.45
  }
  const crown = new THREE.Group()
  crown.position.set(x, y, 0)
  const leaves = 7 + Math.floor(random() * 3)
  for (let index = 0; index < leaves; index += 1) {
    const leaf = new THREE.Mesh(palmLeafGeo, palmLeafMat)
    leaf.rotation.order = "YZX"
    leaf.rotation.y = (index / leaves) * Math.PI * 2 + random() * 0.3
    leaf.rotation.z = -0.35 - random() * 0.35
    leaf.castShadow = true
    crown.add(leaf)
  }
  for (let index = 0; index < 3; index += 1) {
    const angle = (index / 3) * Math.PI * 2
    crown.add(mesh(coconutGeo, palmTrunkMat, Math.cos(angle) * 0.22, -0.2, Math.sin(angle) * 0.22))
  }
  group.add(crown)
  group.scale.setScalar(scale * (0.85 + random() * 0.3))
  group.rotation.y = random() * Math.PI * 2
  return group
}

function bush(random: () => number) {
  const group = new THREE.Group()
  const material = random() > 0.5 ? leafDarkMat : leafMat
  for (let index = 0; index < 3; index += 1) {
    const blob = mesh(bushGeo, material, (random() - 0.5) * 1.2, 0.45, (random() - 0.5) * 1.2)
    blob.scale.set(1, 0.75, 1)
    blob.castShadow = true
    group.add(blob)
  }
  return group
}

function addTreeBand(
  group: THREE.Group,
  random: () => number,
  bounds: readonly [minGridX: number, maxGridX: number, minGridY: number, maxGridY: number],
  count: number,
  scale = 1,
  palmRatio = 0
) {
  const [minGridX, maxGridX, minGridY, maxGridY] = bounds
  for (let index = 0; index < count; index += 1) {
    const gridX = minGridX + random() * (maxGridX - minGridX)
    const gridY = minGridY + random() * (maxGridY - minGridY)
    const [x, z] = sitePointFromGrid(gridX, gridY)
    const item =
      random() < palmRatio
        ? palm(random, scale * 0.8)
        : tree(random, scale + random() * 0.45)
    item.position.set(x, 0, z)
    group.add(item)
  }
}

function bollard() {
  const group = new THREE.Group()
  const post = mesh(postGeo, postMat, 0, 0.66, 0)
  post.castShadow = true
  group.add(post)
  group.add(mesh(postBandGeo, postBandMat, 0, 0.9, 0))
  group.add(mesh(postBandGeo, postBandMat, 0, 0.48, 0))
  return group
}


export function buildVegetation() {
  const group = new THREE.Group()
  group.name = "vegetation"
  const random = seededRandom(20260923)

  // Chỉ đặt cây trong các bồn cây được thể hiện trên mặt bằng.
  TRAFFIC_ISLAND_TREE_SPOTS.forEach(([x, z]) => {
    const item = tree(random, 0.75 + random() * 0.45)
    item.position.set(x, 0, z)
    group.add(item)
  })

  PERIMETER_TREE_SPOTS.forEach(([x, z]) => {
    const item = tree(random, 0.72 + random() * 0.32)
    item.position.set(x, 0, z)
    group.add(item)
  })

  ACROSS_ROAD_TREE_SPOTS.forEach(([x, z], index) => {
    const item = index % 3 === 1 ? palm(random, 1.25) : tree(random, 1.2 + random() * 0.38)
    item.position.set(x, 0, z)
    group.add(item)
  })

  // Ba dải cây ngoài khuôn viên theo phối cảnh: sau nhà dân, sau nhà xưởng và bên kia sông.
  addTreeBand(group, random, [-57, -35, 12, 176], 60, 1.8, 0.3)
  addTreeBand(group, random, [263, 278, 82, 166], 12, 1.3)
  addTreeBand(group, random, [285, 307, 10, 176], 44, 1.7, 0.3)
  addTreeBand(group, random, [-4, 210, 216, 232], 52, 1.9, 0.45)

  // Bụi cây thấp xen giữa các gốc cây trong bồn cảnh quan.
  TRAFFIC_ISLAND_TREE_SPOTS.forEach(([x, z], index) => {
    if (index % 2 === 1) return
    const item = bush(random)
    item.position.set(x + 2.2, 0, z + 1.4)
    group.add(item)
  })

  return group
}

export function buildTrainingProps() {
  const group = new THREE.Group()
  group.name = "trainingMarkings"
  const bollardsOnGrid: Array<[number, number]> = []
  for (let gridX = 110; gridX <= 190; gridX += 16) {
    bollardsOnGrid.push([gridX, 164], [gridX, 110])
  }
  for (let gridY = 122; gridY <= 152; gridY += 15) {
    bollardsOnGrid.push([110, gridY], [190, gridY])
  }
  bollardsOnGrid.forEach(([gridX, gridY]) => {
    const [x, z] = sitePointFromGrid(gridX, gridY)
    const item = bollard()
    item.position.set(x, 0, z)
    group.add(item)
  })
  return group
}

function place(group: THREE.Group, item: THREE.Object3D, gridX: number, gridY: number, rotY = 0) {
  const [x, z] = sitePointFromGrid(gridX, gridY)
  item.position.set(x, 0, z)
  item.rotation.y = rotY
  group.add(item)
}

/** Xe đỗ tĩnh: xe tập lái trong ô ghép xe, dưới nhà xe và xe máy dưới mái che. */
export function buildVehicles() {
  const group = new THREE.Group()
  group.name = "vehicles"
  const colors = [PALETTE.carWhite, PALETTE.carSilver, PALETTE.carWhite, PALETTE.carRed, PALETTE.carBlue]

  // Ô ghép xe khu sát hạch (10 ô × 3.8 m tại Y=138; 9 ô × 4.2 m tại Y=114).
  ;[1, 2, 5, 8].forEach((slot, index) => {
    const item = car({ color: colors[index % colors.length], trainer: index % 2 === 0 })
    item.scale.setScalar(0.88)
    place(group, item, 151 - 19 + (slot + 0.5) * 3.8, 138, index % 2 ? Math.PI / 2 : -Math.PI / 2)
  })
  ;[0, 3, 4, 7].forEach((slot, index) => {
    const item = car({ color: colors[(index + 2) % colors.length], trainer: index % 2 === 1 })
    item.scale.setScalar(0.88)
    place(group, item, 147 - 18.9 + (slot + 0.5) * 4.2, 114, Math.PI / 2)
  })

  // Xe tập lái đỗ dưới dãy nhà xe mép trái.
  ;[6, 12, 26, 38, 44, 60, 66, 72].forEach((gridY, index) => {
    place(
      group,
      car({ color: index % 3 === 2 ? PALETTE.carSilver : PALETTE.carWhite, trainer: true }),
      25.5,
      gridY,
      index % 2 ? 0 : Math.PI
    )
  })

  // Xe tải hạng C1 trên sân trung tâm.
  place(group, truck(), 176, 92, Math.PI)
  place(group, truck(PALETTE.carTeal), 176, 87, Math.PI)

  // Hàng xe máy dưới mái che sân xe máy.
  for (let gridX = 32; gridX <= 74; gridX += 2.4) {
    const item = motorbike(
      [PALETTE.carRed, PALETTE.carBlue, PALETTE.carBlack, PALETTE.carSilver][Math.round(gridX) % 4],
      false
    )
    place(group, item, gridX, 143, Math.PI / 2)
  }
  return group
}
