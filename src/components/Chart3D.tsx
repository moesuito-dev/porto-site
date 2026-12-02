import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export interface Bar3D {
  label: string
  value: number
  n: number
  color: string
  /** 0 = the makers, in front; 1 = their best models, to the right */
  row: 0 | 1
  /** top performers: gold collar, gold cap, gold value and a star */
  best?: boolean
}

const GOLD = 0xffd54a
const MAXH = 6.2

function sprite(text: string, o: { size?: number; color?: string; bold?: boolean; k?: number } = {}) {
  const size = o.size ?? 30
  const cv = document.createElement('canvas')
  const ctx = cv.getContext('2d')!
  const font = `${o.bold ? '700' : '500'} ${size}px Inter Variable, Inter, system-ui, sans-serif`
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + 24
  cv.width = w
  cv.height = size + 24
  ctx.font = font
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(0,0,0,0.85)'
  ctx.shadowBlur = 8
  ctx.fillStyle = o.color ?? '#c3cad5'
  ctx.fillText(text, 12, cv.height / 2 + 1)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const s = new THREE.Sprite(mat)
  const k = o.k ?? 0.012
  s.scale.set(w * k, cv.height * k, 1)
  s.renderOrder = 10
  return s
}

interface Item {
  bar: Bar3D
  mesh: THREE.Mesh
  h: number
  x: number
  z: number
  val: THREE.Sprite
  name: THREE.Sprite
  nameOff: number
  ring?: THREE.Mesh
  delay: number
}

export function Chart3D({ bars, unit, ariaLabel, tip }: { bars: Bar3D[]; unit: string; ariaLabel: string; tip: (b: Bar3D) => string }) {
  const host = useRef<HTMLDivElement>(null)
  const tipEl = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el || !bars.length) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const H = el.clientWidth < 560 ? 360 : 460
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(el.clientWidth, H)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = 'pan-y'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, el.clientWidth / H, 0.1, 150)
    scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x10141a, 0.9))
    const sun = new THREE.DirectionalLight(0xffffff, 2.1)
    sun.position.set(7, 15, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 14, bottom: -14, near: 1, far: 50 })
    sun.shadow.bias = -0.0004
    sun.shadow.radius = 5
    scene.add(sun)
    const rim = new THREE.DirectionalLight(0x5eead4, 0.6)
    rim.position.set(-9, 6, -8)
    scene.add(rim)

    const front = bars.filter((b) => b.row === 0)
    const back = bars.filter((b) => b.row === 1)
    const max = Math.max(...bars.map((b) => b.value), 1)
    const top = Math.max(5, Math.ceil(max / 5) * 5) // axis top, a multiple of 5
    const unitH = MAXH / top
    const disposables: { dispose(): void }[] = []
    const track = <T extends { dispose(): void }>(d: T) => { disposables.push(d); return d }

    // ---- layout: the makers on the left, their best models on the right ----
    const VW = 1.7, VG = 0.9, MW = 0.85, MG = 0.7, SEP = 2.4
    const vTotal = front.length * VW + Math.max(0, front.length - 1) * VG
    const GG = 1.0 // extra gap between one maker's models and the next
    const backPos: number[] = []
    let cursor = 0
    back.forEach((b, i) => {
      if (i && back[i - 1].color !== b.color) cursor += GG
      backPos.push(cursor)
      cursor += MW + MG
    })
    const mTotal = back.length ? cursor - MG : 0
    const whole = vTotal + (back.length ? SEP + mTotal : 0)
    const x0 = -whole / 2

    // floor that only shows shadows, a grid and a faint wall with the FPS scale
    const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(70, 40)), track(new THREE.ShadowMaterial({ opacity: 0.4 })))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)
    const grid = new THREE.GridHelper(44, 44, 0x2a3442, 0x161c25)
    ;(grid.material as THREE.Material).transparent = true
    ;(grid.material as THREE.Material).opacity = 0.7
    grid.position.y = 0.002
    scene.add(grid)
    track(grid.geometry); track(grid.material as THREE.Material)

    const wallZ = -2.6
    for (let v = 0; v <= top; v += 5) {
      const y = v * unitH
      const g = track(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0 - 1.4, y, wallZ), new THREE.Vector3(x0 + whole + 1.4, y, wallZ)]))
      const m = track(new THREE.LineBasicMaterial({ color: v === 0 ? 0x3a4656 : 0x232b36, transparent: true, opacity: 0.9 }))
      scene.add(new THREE.Line(g, m))
      if (v > 0) {
        const t = sprite(String(v), { size: 26, color: '#8f9aab', k: 0.011 })
        t.position.set(x0 - 2.0, y, wallZ)
        scene.add(t)
        track(t.material.map!); track(t.material)
      }
    }
    const axis = sprite(unit, { size: 24, color: '#5eead4', bold: true, k: 0.011 })
    axis.position.set(x0 - 2.0, top * unitH + 0.7, wallZ)
    scene.add(axis)
    track(axis.material.map!); track(axis.material)

    // ---- bars ----
    const items: Item[] = []
    const meshes: THREE.Mesh[] = []
    const byMesh = new Map<THREE.Object3D, Item>()
    const place = (list: Bar3D[], w: number, gap: number, xs: number, base: number, pos?: number[]) => {
      list.forEach((b, i) => {
        const h = Math.max(0.12, b.value * unitH)
        const x = pos ? xs + pos[i] + w / 2 : xs + w / 2 + i * (w + gap)
        const geo = track(new RoundedBoxGeometry(w, h, w, 4, Math.min(0.14, w * 0.16)))
        const mat = track(new THREE.MeshPhysicalMaterial({ color: b.color, roughness: 0.32, metalness: 0.08, clearcoat: 0.7, clearcoatRoughness: 0.22, emissive: b.color, emissiveIntensity: b.best ? 0.22 : 0.05 }))
        const mesh = new THREE.Mesh(geo, mat)
        mesh.castShadow = true
        mesh.receiveShadow = true
        scene.add(mesh)
        meshes.push(mesh)

        const big = b.row === 0
        const val = sprite(b.value.toFixed(1), { size: big ? 46 : 34, color: b.best ? '#ffd54a' : '#ffffff', bold: true, k: big ? 0.0125 : 0.011 })
        scene.add(val)
        track(val.material.map!); track(val.material)
        const nm = `${b.best ? '★ ' : ''}${b.label}`
        const name = sprite(nm, { size: big ? 36 : nm.length > 10 ? 21 : 25, color: big ? '#e8ecf1' : b.best ? '#ffe9a0' : '#a8b3c4', bold: big, k: big ? 0.0125 : 0.0105 })
        scene.add(name)
        track(name.material.map!); track(name.material)

        let ring: THREE.Mesh | undefined
        if (b.best) {
          ring = new THREE.Mesh(track(new THREE.TorusGeometry(w * 0.66, 0.03, 12, 56)), track(new THREE.MeshBasicMaterial({ color: GOLD })))
          ring.rotation.x = Math.PI / 2
          scene.add(ring)
        }
        const it: Item = { bar: b, mesh, h, x, z: base, val, name, nameOff: big ? 0 : 0.95, ring, delay: i * 70 + (b.row === 1 ? 250 : 0) }
        items.push(it)
        byMesh.set(mesh, it)
      })
    }
    place(front, VW, VG, x0, 0)
    place(back, MW, MG, x0 + vTotal + SEP, 0, backPos)

    // a slab under each maker's models, with the maker's name
    const groups = new Map<string, number[]>()
    back.forEach((b, i) => groups.set(b.color, [...(groups.get(b.color) ?? []), i]))
    groups.forEach((idx, color) => {
      const xa = x0 + vTotal + SEP + backPos[idx[0]] - 0.35
      const xb = x0 + vTotal + SEP + backPos[idx[idx.length - 1]] + MW + 0.35
      const slab = new THREE.Mesh(track(new THREE.BoxGeometry(xb - xa, 0.1, MW + 1.3)), track(new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.28, roughness: 0.6 })))
      slab.position.set((xa + xb) / 2, 0.05, 0)
      slab.receiveShadow = true
      scene.add(slab)
    })
    // ---- camera, fitted to the width so nothing is cut at any screen size ----
    const dir = new THREE.Vector3(0, 0.46, 1).normalize()
    const target = new THREE.Vector3(0, 2.5, 0)
    const fit = () => {
      const aspect = el.clientWidth / H
      const need = whole + 7
      const dist = Math.min(60, Math.max(15, need / 2 / (Math.tan((camera.fov * Math.PI) / 360) * aspect)))
      camera.position.copy(target).addScaledVector(dir, dist)
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    fit()

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(target)
    controls.enablePan = false
    controls.enableZoom = false
    controls.enableDamping = true
    controls.minPolarAngle = 0.7
    controls.maxPolarAngle = 1.4
    controls.minAzimuthAngle = -0.75
    controls.maxAzimuthAngle = 0.75
    controls.autoRotate = !reduced
    controls.addEventListener('start', () => { controls.autoRotate = false })
    controls.update()

    const ray = new THREE.Raycaster()
    const ptr = new THREE.Vector2()
    let hover: Item | null = null
    const onMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect()
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ptr, camera)
      const hit = ray.intersectObjects(meshes)[0]?.object
      hover = hit ? byMesh.get(hit) ?? null : null
      renderer.domElement.style.cursor = hover ? 'pointer' : 'grab'
      const t = tipEl.current
      if (!t) return
      if (hover) {
        t.textContent = tip(hover.bar)
        t.style.opacity = '1'
        t.style.transform = `translate(${Math.min(e.clientX - r.left + 14, r.width - 250)}px, ${e.clientY - r.top + 14}px)`
      } else t.style.opacity = '0'
    }
    const onLeave = () => { hover = null; if (tipEl.current) tipEl.current.style.opacity = '0' }
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerleave', onLeave)

    const ro = new ResizeObserver(() => { renderer.setSize(el.clientWidth, H); fit() })
    ro.observe(el)

    // ---- loop: bars grow in, then a slow sweep until the user touches it ----
    const t0 = performance.now()
    let dirSign = 1
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const now = performance.now() - t0
      for (const it of items) {
        const p = reduced ? 1 : Math.min(1, Math.max(0, (now - it.delay) / 800))
        const e = 1 - Math.pow(1 - p, 3)
        const k = it === hover ? 1.07 : 1
        it.mesh.scale.x += (k - it.mesh.scale.x) * 0.22
        it.mesh.scale.z += (k - it.mesh.scale.z) * 0.22
        it.mesh.scale.y = Math.max(0.001, e)
        it.mesh.position.set(it.x, (it.h * e) / 2, it.z)
        const hy = it.h * e
        it.val.position.set(it.x, hy + 0.55 + (it.bar.best ? 0.42 : 0), it.z)
        it.val.visible = p > 0.15
        if (it.bar.row === 0) it.name.position.set(it.x, -0.5, it.z + 1.15)
        else it.name.position.set(it.x, hy + 0.55 + 0.62 + (it.bar.best ? 0.42 : 0), it.z)
        it.name.visible = p > 0.15
        if (it.ring) { it.ring.position.set(it.x, hy + 0.1, it.z); it.ring.rotation.z += reduced ? 0 : 0.018 }
      }
      if (controls.autoRotate) {
        const az = controls.getAzimuthalAngle()
        if (az > 0.5) dirSign = -1
        if (az < -0.5) dirSign = 1
        controls.autoRotateSpeed = 0.9 * dirSign
      }
      controls.update()
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('pointerleave', onLeave)
      controls.dispose()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [bars, tip, unit])

  return (
    <div className="relative overflow-hidden rounded-xl bg-[radial-gradient(ellipse_at_50%_100%,rgba(94,234,212,0.10),transparent_62%)]" role="img" aria-label={ariaLabel}>
      <div ref={host} className="h-[360px] w-full sm:h-[460px]" />
      <div ref={tipEl} className="pointer-events-none absolute left-0 top-0 max-w-[15rem] rounded-lg border border-line bg-panel-2/95 px-3 py-2 text-xs text-ink opacity-0 shadow-lg transition-opacity" />
    </div>
  )
}
