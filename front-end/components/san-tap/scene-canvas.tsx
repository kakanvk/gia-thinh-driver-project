"use client"

import type * as THREE from "three"
import type { RefObject } from "react"
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react"

import type { SanTapVisibility } from "./groups"
import { SAN_TAP_HOME } from "./view"
import type { SanTapArea, SanTapLabel } from "./labels"

export interface LabelScreen {
  id: string
  text: string
  areaId: string
  x: number
  y: number
  visible: boolean
}

export interface SanTapHandle {
  focus: (area: SanTapArea) => void
  zoom: (factor: number) => void
  reset: () => void
}

interface SanTapCanvasProps {
  onLabels?: (labels: LabelScreen[]) => void
  /**
   * Phần tử DOM của từng nhãn (theo id). Canvas tự đặt vị trí mỗi khung hình
   * bằng transform, không qua React state nên nhãn bám mô hình mượt khi xoay.
   */
  labelElements?: RefObject<Map<string, HTMLElement>>
  visibility?: SanTapVisibility
  className?: string
}

interface PendingFocus {
  target: THREE.Vector3
  zoom: number
  position?: THREE.Vector3
}

export const SanTapCanvas = forwardRef<SanTapHandle, SanTapCanvasProps>(function SanTapCanvas(
  { onLabels, labelElements, visibility = {}, className },
  ref
) {
  const mountRef = useRef<HTMLDivElement>(null)
  const threeRef = useRef<typeof THREE | null>(null)
  const sceneRef = useRef<{
    camera: THREE.OrthographicCamera
    groups: Record<string, THREE.Group>
    labels: SanTapLabel[]
  } | null>(null)
  const controlsRef = useRef<{
    target: THREE.Vector3
    update: () => void
    minZoom: number
    maxZoom: number
  } | null>(null)
  const pendingRef = useRef<PendingFocus | null>(null)
  // Shadow map tĩnh (chế độ nhẹ) phải vẽ lại khi bật/tắt lớp nhà, cây.
  const invalidateShadowsRef = useRef<() => void>(() => {})
  const baseZoomRef = useRef(1)
  const onLabelsRef = useRef(onLabels)
  onLabelsRef.current = onLabels
  const labelElementsRef = useRef(labelElements)
  labelElementsRef.current = labelElements

  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  const visibilityRef = useRef(visibility)
  visibilityRef.current = visibility

  const applyVisibility = useCallback((next: SanTapVisibility) => {
    const groups = sceneRef.current?.groups
    if (!groups) return
    Object.entries(next).forEach(([key, visible]) => {
      const group = groups[key]
      if (group && visible !== undefined) group.visible = visible
    })
    invalidateShadowsRef.current()
  }, [])

  useEffect(() => {
    applyVisibility(visibility)
  }, [applyVisibility, visibility])

  useImperativeHandle(
    ref,
    () => ({
      focus(area) {
        const THREE = threeRef.current
        if (!THREE) return
        const target = new THREE.Vector3(area.target[0], area.target[1], area.target[2])
        const camera = sceneRef.current?.camera
        const controls = controlsRef.current
        // Giữ nguyên hướng nhìn hiện tại, chỉ trượt camera tới khu vực mới.
        const position =
          camera && controls
            ? target.clone().add(camera.position.clone().sub(controls.target))
            : undefined
        pendingRef.current = {
          target,
          zoom: Math.max(0.8, Math.min(3.5, 270 / area.distance)),
          position,
        }
      },
      zoom(factor) {
        const THREE = threeRef.current
        const controls = controlsRef.current
        const camera = sceneRef.current?.camera
        if (!THREE || !controls || !camera) return
        camera.zoom = THREE.MathUtils.clamp(
          camera.zoom / factor,
          controls.minZoom,
          controls.maxZoom
        )
        camera.updateProjectionMatrix()
        controls.update()
      },
      reset() {
        const THREE = threeRef.current
        if (!THREE) return
        pendingRef.current = {
          target: new THREE.Vector3(0, 0, 0),
          zoom: baseZoomRef.current,
          position: new THREE.Vector3(...SAN_TAP_HOME),
        }
      },
    }),
    []
  )

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let disposed = false
    let frame = 0
    let cleanup: (() => void) | undefined

    const start = async () => {
      try {
        const THREE = await import("three")
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js")
        const { createSanTapScene } = await import("./scene")
        if (disposed) return
        threeRef.current = THREE

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const isMobile =
          window.matchMedia("(max-width: 768px)").matches ||
          window.matchMedia("(pointer: coarse)").matches

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
        const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4
        // Chế độ nhẹ cho điện thoại / máy yếu: giảm độ phân giải, bóng tĩnh, 30 fps.
        const lite = isMobile || lowEnd
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 2))
        // Bóng đổ là thứ tạo khối nhiều nhất: điện thoại vẫn bật nhưng giảm độ phân giải.
        const shadowMapSize = lite ? 1024 : 4096
        renderer.shadowMap.enabled = true
        // Ở chế độ nhẹ, cảnh tĩnh chỉ cần vẽ shadow map một lần thay vì mỗi khung hình.
        renderer.shadowMap.autoUpdate = !lite
        renderer.shadowMap.needsUpdate = true
        invalidateShadowsRef.current = () => {
          renderer.shadowMap.needsUpdate = true
        }
        renderer.shadowMap.type = THREE.PCFShadowMap
        renderer.toneMapping = THREE.NeutralToneMapping
        renderer.toneMappingExposure = 1.0
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.domElement.style.display = "block"
        renderer.domElement.style.width = "100%"
        renderer.domElement.style.height = "100%"
        renderer.domElement.style.touchAction = "none"
        mount.appendChild(renderer.domElement)

        const sanTap = createSanTapScene({ shadowMapSize, dynamicShadows: !lite })
        sanTap.attachEnvironment(renderer)
        sceneRef.current = { camera: sanTap.camera, groups: sanTap.groups, labels: sanTap.labels }
        applyVisibility(visibilityRef.current)

        const controls = new OrbitControls(sanTap.camera, renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.07
        controls.enablePan = true
        controls.enableRotate = true
        controls.minPolarAngle = 0.08
        controls.maxPolarAngle = 1.3
        controls.minZoom = 0.72
        controls.maxZoom = 5
        controls.autoRotate = false
        controls.autoRotateSpeed = 0.22
        controls.target.copy(sanTap.target)
        controlsRef.current = controls

        let autoRotateTimer: number | undefined
        const pauseAutoRotate = () => {
          controls.autoRotate = false
          if (autoRotateTimer !== undefined) window.clearTimeout(autoRotateTimer)
          autoRotateTimer = undefined
        }
        const scheduleAutoRotate = () => {
          pauseAutoRotate()
          if (reduced) return
          autoRotateTimer = window.setTimeout(() => {
            controls.autoRotate = true
            autoRotateTimer = undefined
          }, 2000)
        }
        controls.addEventListener("start", pauseAutoRotate)
        controls.addEventListener("end", scheduleAutoRotate)
        scheduleAutoRotate()

        baseZoomRef.current = sanTap.camera.zoom

        const resize = () => {
          const width = mount.clientWidth || 1
          const height = mount.clientHeight || 1
          renderer.setSize(width, height, false)
          const aspect = width / height
          const portraitFit = aspect < 1 ? 1 / Math.max(aspect, 0.55) : 1
          const fittedHeight = sanTap.viewHeight * portraitFit
          sanTap.camera.left = (-fittedHeight * aspect) / 2
          sanTap.camera.right = (fittedHeight * aspect) / 2
          sanTap.camera.top = fittedHeight / 2
          sanTap.camera.bottom = -fittedHeight / 2
          sanTap.camera.updateProjectionMatrix()
          controls.update()
        }
        resize()

        const labelVector = new THREE.Vector3()
        let lastLabelTime = 0
        let running = true
        let onScreen = true
        let lastFrameTime = performance.now()

        const render = () => {
          frame = requestAnimationFrame(render)
          if (!running || !onScreen) return

          const now = performance.now()
          // Giới hạn ~30 fps ở chế độ nhẹ để đỡ nóng máy và tốn pin.
          if (lite && now - lastFrameTime < 30) return
          const delta = (now - lastFrameTime) / 1000
          lastFrameTime = now
          if (!reduced) sanTap.update(delta)

          // Di chuyển camera mượt tới khu vực được chọn
          const pending = pendingRef.current
          if (pending) {
            pauseAutoRotate()
            controls.target.lerp(pending.target, 0.12)
            if (pending.position) sanTap.camera.position.lerp(pending.position, 0.12)
            sanTap.camera.zoom = THREE.MathUtils.lerp(sanTap.camera.zoom, pending.zoom, 0.12)
            sanTap.camera.updateProjectionMatrix()
            if (
              controls.target.distanceTo(pending.target) < 0.3 &&
              Math.abs(sanTap.camera.zoom - pending.zoom) < 0.02 &&
              (!pending.position || sanTap.camera.position.distanceTo(pending.position) < 0.5)
            ) {
              controls.target.copy(pending.target)
              sanTap.camera.zoom = pending.zoom
              if (pending.position) sanTap.camera.position.copy(pending.position)
              sanTap.camera.updateProjectionMatrix()
              pendingRef.current = null
              scheduleAutoRotate()
            }
            controls.update()
          }

          controls.update()
          renderer.render(sanTap.scene, sanTap.camera)

          // Đặt vị trí nhãn trực tiếp trên DOM, đồng bộ với khung hình vừa vẽ.
          const elements = labelElementsRef.current?.current
          if (elements && elements.size > 0) {
            const width = mount.clientWidth || 1
            const height = mount.clientHeight || 1
            sanTap.labels.forEach((label) => {
              const element = elements.get(label.id)
              if (!element) return
              labelVector.set(label.position[0], label.position[1], label.position[2])
              labelVector.project(sanTap.camera)
              const x = (labelVector.x * 0.5 + 0.5) * width
              const y = (-labelVector.y * 0.5 + 0.5) * height
              const visible =
                labelVector.z < 1 && x > 70 && x < width - 70 && y > 34 && y < height - 80
              element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
              element.style.visibility = visible ? "visible" : "hidden"
            })
          }

          if (onLabelsRef.current && now - lastLabelTime > 60) {
            lastLabelTime = now
            const width = mount.clientWidth || 1
            const height = mount.clientHeight || 1
            const projected: LabelScreen[] = sanTap.labels.map((label) => {
              labelVector.set(label.position[0], label.position[1], label.position[2])
              labelVector.project(sanTap.camera)
              const x = (labelVector.x * 0.5 + 0.5) * width
              const y = (-labelVector.y * 0.5 + 0.5) * height
              return {
                id: label.id,
                text: label.text,
                areaId: label.areaId,
                x,
                y,
                visible:
                  labelVector.z < 1 && x > 70 && x < width - 70 && y > 34 && y < height - 80,
              }
            })
            onLabelsRef.current(projected)
          }
        }
        render()

        const onVisibility = () => {
          running = !document.hidden
          if (running) scheduleAutoRotate()
          else pauseAutoRotate()
        }
        document.addEventListener("visibilitychange", onVisibility)

        const resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(mount)

        const intersectionObserver = new IntersectionObserver(
          (entries) => entries.forEach((entry) => (onScreen = entry.isIntersecting)),
          { threshold: 0 }
        )
        intersectionObserver.observe(mount)

        setReady(true)

        cleanup = () => {
          cancelAnimationFrame(frame)
          document.removeEventListener("visibilitychange", onVisibility)
          controls.removeEventListener("start", pauseAutoRotate)
          controls.removeEventListener("end", scheduleAutoRotate)
          pauseAutoRotate()
          resizeObserver.disconnect()
          intersectionObserver.disconnect()
          controls.dispose()
          sanTap.dispose()
          renderer.dispose()
          renderer.forceContextLoss()
          sceneRef.current = null
          controlsRef.current = null
          if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
        }
      } catch (error) {
        console.error("Không dựng được sân tập 3D", error)
        if (!disposed) setFailed(true)
      }
    }

    void start()

    return () => {
      disposed = true
      cleanup?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={className ?? "absolute inset-0"}>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#c5dcf2,#eef4fa)]">
        <div ref={mountRef} className="absolute inset-0" />
        {/* Mép dưới mờ dần vào màu sương, đồng bộ với sương xa ở mép trên. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-[linear-gradient(to_top,rgba(201,220,235,0.95),rgba(201,220,235,0.55)_35%,rgba(201,220,235,0)_100%)]" />
      </div>
      {!ready && !failed ? (
        <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-navy/60">
          Đang dựng sân tập…
        </div>
      ) : null}
      {failed ? (
        <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-semibold text-navy/60">
          Thiết bị không hỗ trợ WebGL nên chưa xem được sân tập 3D.
        </div>
      ) : null}
    </div>
  )
})
