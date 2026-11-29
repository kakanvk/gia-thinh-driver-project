import * as THREE from "three"

import { sitePointFromGrid } from "./data/site-layout"
import { PALETTE } from "./materials"
import { car, motorbike, truck } from "./vehicles"

interface Mover {
  object: THREE.Object3D
  curve: THREE.Curve<THREE.Vector3>
  length: number
  speed: number
  t: number
}

export interface SanTapTraffic {
  group: THREE.Group
  update: (delta: number) => void
}

/** Vòng kín gồm hai đoạn thẳng song song và hai cung quay đầu bán kính r. */
function laneLoop(x1: number, z1: number, x2: number, z2: number, offset: number) {
  const points: THREE.Vector3[] = []
  const dx = x2 - x1
  const dz = z2 - z1
  const length = Math.hypot(dx, dz)
  const ux = dx / length
  const uz = dz / length
  // Pháp tuyến bên phải theo chiều đi (đi bên phải đường).
  const rx = -uz
  const rz = ux
  const steps = 10
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    points.push(new THREE.Vector3(x1 + dx * t + rx * offset, 0, z1 + dz * t + rz * offset))
  }
  for (let i = 1; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI
    points.push(
      new THREE.Vector3(
        x2 + rx * offset * Math.cos(angle) + ux * offset * Math.sin(angle),
        0,
        z2 + rz * offset * Math.cos(angle) + uz * offset * Math.sin(angle)
      )
    )
  }
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    points.push(new THREE.Vector3(x2 - dx * t - rx * offset, 0, z2 - dz * t - rz * offset))
  }
  for (let i = 1; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI
    points.push(
      new THREE.Vector3(
        x1 - rx * offset * Math.cos(angle) - ux * offset * Math.sin(angle),
        0,
        z1 - rz * offset * Math.cos(angle) - uz * offset * Math.sin(angle)
      )
    )
  }
  return new THREE.CatmullRomCurve3(points, true, "centripetal")
}

/** Hình số 8 ghép từ hai vòng tròn chạy ngược chiều nhau (tâm lệch theo trục Z). */
function figureEightPath(cx: number, cz: number, radius: number, spacing: number) {
  const points: THREE.Vector3[] = []
  const a = cz - spacing / 2
  const b = cz + spacing / 2
  const steps = 24
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2
    points.push(new THREE.Vector3(cx + Math.sin(angle) * radius, 0, a + Math.cos(angle) * radius))
  }
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2
    points.push(new THREE.Vector3(cx + Math.sin(angle) * radius, 0, b - Math.cos(angle) * radius))
  }
  return new THREE.CatmullRomCurve3(points, true, "centripetal")
}

const position = new THREE.Vector3()
const tangent = new THREE.Vector3()

function placeOnCurve(mover: Mover) {
  mover.curve.getPointAt(mover.t, position)
  mover.curve.getTangentAt(mover.t, tangent)
  mover.object.position.set(position.x, 0, position.z)
  // Mô hình xe hướng +X nên góc quay = -atan2(z, x).
  mover.object.rotation.y = -Math.atan2(tangent.z, tangent.x)
}

/**
 * Xe chuyển động trong sân: ô tô tập lái trên trục đường giữa, xe máy chạy vòng số 8
 * và xe lưu thông trên quốc lộ trước cổng. Không gộp mesh để có thể di chuyển.
 */
export function createTraffic({ castShadow = true }: { castShadow?: boolean } = {}): SanTapTraffic {
  const group = new THREE.Group()
  group.name = "traffic"
  const movers: Mover[] = []

  const add = (object: THREE.Object3D, curve: THREE.Curve<THREE.Vector3>, speed: number, t: number) => {
    object.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) child.castShadow = castShadow
    })
    const mover: Mover = { object, curve, length: curve.getLength(), speed, t }
    placeOnCurve(mover)
    group.add(object)
    movers.push(mover)
  }

  // Trục đường giữa sân: từ cổng (Y=2) lên nút giao phía trên (Y=97).
  const [gateX, gateZ] = sitePointFromGrid(110, 8)
  const [topX, topZ] = sitePointFromGrid(110, 97)
  const centralLoop = laneLoop(gateX, gateZ, topX, topZ, 2.6)
  add(car({ trainer: true }), centralLoop, 5.5, 0)
  add(car({ trainer: true, color: PALETTE.carSilver }), centralLoop, 5.5, 0.5)

  // Xe máy tập vòng số 8 ở hai sân.
  const [eightAX, eightAZ] = sitePointFromGrid(43, 90)
  const [eightBX, eightBZ] = sitePointFromGrid(61, 90)
  add(motorbike(PALETTE.carRed), figureEightPath(eightAX, eightAZ, 5.2, 11), 3.2, 0)
  add(motorbike(PALETTE.carBlue), figureEightPath(eightBX, eightBZ, 5.2, 11), 3, 0.4)

  // Quốc lộ trước cổng: hai làn ngược chiều.
  const eastbound = new THREE.LineCurve3(new THREE.Vector3(-150, 0, 103.6), new THREE.Vector3(150, 0, 103.6))
  const westbound = new THREE.LineCurve3(new THREE.Vector3(150, 0, 97.4), new THREE.Vector3(-150, 0, 97.4))
  add(car({ color: PALETTE.carRed }), eastbound, 13, 0.1)
  add(truck(PALETTE.carTeal), eastbound, 10, 0.65)
  add(car({ color: PALETTE.carBlack }), westbound, 12, 0.3)
  add(car({ color: PALETTE.carBlue }), westbound, 14, 0.8)

  function update(delta: number) {
    const step = Math.min(delta, 0.1)
    movers.forEach((mover) => {
      mover.t = (mover.t + (mover.speed * step) / mover.length) % 1
      placeOnCurve(mover)
    })
  }

  return { group, update }
}
