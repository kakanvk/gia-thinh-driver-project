import * as THREE from "three"

import { buildBuildings } from "./buildings"
import type { SanTapGroups } from "./groups"
import { sanTapLabels, type SanTapLabel } from "./labels"
import { disposeMaterials, PALETTE, waterSurface } from "./materials"
import { mergeStaticGroup } from "./merge"
import { buildTrainingProps, buildVehicles, buildVegetation } from "./props"
import { buildSiteGroups } from "./site"
import { skyEnvironmentTexture } from "./textures"
import { createTraffic } from "./traffic"
import { SAN_TAP_HOME } from "./view"

export interface SanTapSceneOptions {
  /** Độ phân giải shadow map; 0 = tắt đổ bóng (thiết bị yếu). */
  shadowMapSize?: number
  /** Xe chạy có đổ bóng (cần cập nhật shadow map mỗi khung hình). */
  dynamicShadows?: boolean
}

export interface SanTapScene {
  scene: THREE.Scene
  camera: THREE.OrthographicCamera
  target: THREE.Vector3
  /** Vị trí camera mặc định (góc nhìn chéo 3D). */
  home: THREE.Vector3
  labels: SanTapLabel[]
  groups: SanTapGroups
  viewHeight: number
  /** Cập nhật chuyển động (xe chạy, nước) theo thời gian, đơn vị giây. */
  update: (delta: number) => void
  /** Gắn môi trường phản chiếu (cần renderer để tạo PMREM). */
  attachEnvironment: (renderer: THREE.WebGLRenderer) => void
  dispose: () => void
}


function merged(source: THREE.Group, options: { cast?: boolean; receive?: boolean } = {}) {
  const result = mergeStaticGroup(source, options)
  result.name = source.name
  return result
}

export function createSanTapScene(options: SanTapSceneOptions = {}): SanTapScene {
  const { shadowMapSize = 2048, dynamicShadows = true } = options
  const scene = new THREE.Scene()
  const haze = new THREE.Color(PALETTE.skyHaze)
  scene.background = haze
  // Sương mờ nhẹ ở phía xa giúp cảnh có chiều sâu khi nghiêng camera.
  scene.fog = new THREE.Fog(haze, 1050, 1500)

  // Ánh sáng trời: xanh nhạt phía trên, phản xạ cỏ phía dưới.
  scene.add(new THREE.HemisphereLight(0xdcecff, 0x7d9a63, 0.75))

  // Nắng chiều ấm, góc thấp hơn để bóng đổ dài và rõ khối.
  const sun = new THREE.DirectionalLight(0xfff1dc, 3.2)
  sun.position.set(-120, 150, 70)
  sun.castShadow = shadowMapSize > 0
  if (shadowMapSize > 0) {
    sun.shadow.mapSize.set(shadowMapSize, shadowMapSize)
    sun.shadow.camera.near = 20
    sun.shadow.camera.far = 560
    sun.shadow.camera.left = -215
    sun.shadow.camera.right = 215
    sun.shadow.camera.top = 175
    sun.shadow.camera.bottom = -175
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.04
    sun.shadow.radius = 3
  }
  scene.add(sun, sun.target)

  // Đèn phụ ngược hướng nắng làm sáng phần tường khuất bóng.
  const fill = new THREE.DirectionalLight(0xc8dcff, 0.45)
  fill.position.set(120, 90, -80)
  scene.add(fill)

  const raw = buildSiteGroups()
  raw.buildings.add(buildBuildings())
  raw.trainingMarkings.add(buildTrainingProps())
  raw.vehicles.add(buildVehicles())
  raw.vegetation.add(buildVegetation())

  const groups: SanTapGroups = {
    site: merged(raw.site, { cast: false, receive: true }),
    roads: merged(raw.roads, { cast: false, receive: true }),
    trainingMarkings: merged(raw.trainingMarkings, { cast: true, receive: false }),
    trafficIslands: merged(raw.trafficIslands, { cast: true, receive: true }),
    buildings: merged(raw.buildings, { cast: true, receive: true }),
    parking: merged(raw.parking, { cast: false, receive: true }),
    vehicles: merged(raw.vehicles, { cast: true, receive: true }),
    vegetation: merged(raw.vegetation, { cast: true, receive: true }),
    surroundings: merged(raw.surroundings, { cast: false, receive: true }),
    water: merged(raw.water, { cast: false, receive: true }),
  }

  // Xe chạy không gộp mesh; gắn vào layer "vehicles" để bật/tắt cùng xe đỗ.
  const traffic = createTraffic({ castShadow: dynamicShadows })
  groups.vehicles.add(traffic.group)

  Object.values(groups).forEach((group) => scene.add(group))

  const viewHeight = 215
  const camera = new THREE.OrthographicCamera(-108, 108, 108, -108, 1, 3200)
  camera.position.set(...SAN_TAP_HOME)
  camera.lookAt(0, 0, 0)
  camera.zoom = 1
  camera.updateProjectionMatrix()

  const water = waterSurface()
  function update(delta: number) {
    traffic.update(delta)
    if (water.map) water.map.offset.x = (water.map.offset.x + delta * 0.004) % 1
  }

  let environment: THREE.Texture | null = null
  function attachEnvironment(renderer: THREE.WebGLRenderer) {
    const pmrem = new THREE.PMREMGenerator(renderer)
    const sky = skyEnvironmentTexture()
    environment = pmrem.fromEquirectangular(sky).texture
    sky.dispose()
    pmrem.dispose()
    scene.environment = environment
    scene.environmentIntensity = 0.3
  }

  function dispose() {
    scene.traverse((object) => {
      const material = (object as THREE.Mesh).material
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose())
      else if (material) material.dispose()
      const geometry = (object as THREE.Mesh).geometry
      if (geometry) geometry.dispose()
    })
    disposeMaterials()
    environment?.dispose()
    scene.clear()
  }

  return {
    scene,
    camera,
    target: new THREE.Vector3(0, 0, 0),
    home: new THREE.Vector3(...SAN_TAP_HOME),
    labels: sanTapLabels,
    groups,
    viewHeight,
    update,
    attachEnvironment,
    dispose,
  }
}
