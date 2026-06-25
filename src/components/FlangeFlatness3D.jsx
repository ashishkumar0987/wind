import { useEffect, useRef, useState, useCallback } from 'react'

const SCENES = [
  {
    tag: 'Precision Engineering',
    title: 'Flatness Measurement of Tower Flanges',
    desc: 'Ensuring accurate joining of wind turbine tower sections through advanced measurement technology.'
  },
  {
    tag: null,
    title: 'The Measurement Challenge',
    desc: 'Small diameters (up to 4m) are straightforward to measure. But large offshore towers with diameters exceeding 5-6 meters require a fundamentally different approach to achieve reliable results.',
    hl1: 'Small diameters (up to 4m) are straightforward to measure.',
    ac: 'large offshore towers'
  },
  {
    tag: 'Patented Technology',
    title: 'Sectional Measurement Method',
    desc: 'The flange is measured as four separate sections, each scanned independently, then mathematically combined into one complete result.',
    ac: 'four separate sections'
  },
  {
    tag: null,
    title: 'Key Advantages',
    bullets: [
      { text: 'Results not affected by flange deformation from ', hl: 'gravitational impact' },
      { text: 'Safer — ', ac: 'all measurement from ground level' },
      { text: 'No ladders or elevated platforms required for the technician' }
    ]
  },
  {
    tag: null,
    title: 'Comprehensive Data Capture',
    bullets: [
      { text: 'Up to ', ac: '5 circles', text2: ' of measuring points per flange' },
      { text: 'Check both ', hl: 'flatness', text2: ' and ', hl2: 'taper angle', text3: ' relative to flange plane' },
      { text: 'Ensures correct joining of tower sections' }
    ]
  },
  {
    tag: null,
    title: 'Instant 3D Visualization',
    desc: 'View results as a 3D deviation map immediately after completing measurement. Evaluate on the display unit — no PC or separate analysis software needed.',
    ac: '3D deviation map'
  },
  {
    tag: null,
    title: 'Streamlined Workflow',
    bullets: [
      { text: 'Multiple ', hl: 'best-fit calculations', text2: ' for possible further processing' },
      { text: 'All results available ', ac: 'directly on site' },
      { text: 'From measurement to decision — in one continuous process' }
    ]
  }
]

export default function FlangeFlatness3D({ accent = '#38bdf8', onBack }) {
  const containerRef = useRef(null)
  const [curScene, setCurScene] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [time, setTime] = useState(0)
  const sceneRef = useRef(0)
  const timeRef = useRef(0)
  const playRef = useRef(true)
  const gTimeRef = useRef(0)
  const threeRef = useRef({})
  const animRef = useRef(null)

  useEffect(() => { playRef.current = playing }, [playing])
  useEffect(() => { sceneRef.current = curScene }, [curScene])

  const SCENE_DUR = 6
  const TOTAL = SCENES.length * SCENE_DUR

  const goToScene = useCallback((idx) => {
    if (idx < 0 || idx >= SCENES.length) return
    const t = threeRef.current
    if (!t.fdEl) return
    t.fdEl.classList.add('on')
    setTimeout(() => {
      sceneRef.current = idx
      timeRef.current = 0
      setCurScene(idx)
      setTime(0)
      if (t.resetScene) t.resetScene()
      if (t.setupScene) t.setupScene(idx)
      setTimeout(() => { if (t.fdEl) t.fdEl.classList.remove('on') }, 120)
    }, 350)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    // Load Three.js
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/three@0.160.0/build/three.module.js'
    script.type = 'module'
    let destroyed = false

    script.onload = () => {
      if (destroyed) return
      import('https://unpkg.com/three@0.160.0/build/three.module.js').then(THREE => {
        if (destroyed) return

        // DOM refs
        const fdEl = el.querySelector('.ff3d-fade')
        const pfEl = el.querySelector('.ff3d-pfill')
        const tdEl = el.querySelector('.ff3d-time')
        const counterEl = el.querySelector('.ff3d-counter')
        const legendEl = el.querySelector('.ff3d-legend')
        const textEls = el.querySelectorAll('.ff3d-scene')

        const t = threeRef.current
        t.fdEl = fdEl
        t.THREE = THREE

        // Scene
        const scene = new THREE.Scene()
        scene.fog = new THREE.FogExp2(0x060a08, 0.032)

        const camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.1, 120)
        camera.position.set(5, 5.5, 5)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
        renderer.setSize(el.clientWidth, el.clientHeight)
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.15
        renderer.setClearColor(0x060a08, 1)
        el.querySelector('.ff3d-canvas').appendChild(renderer.domElement)

        // Lights
        scene.add(new THREE.AmbientLight(0x1a3322, 0.8))
        const dirL = new THREE.DirectionalLight(0xffeedd, 1.5)
        dirL.position.set(6, 12, 5)
        dirL.castShadow = true
        dirL.shadow.mapSize.set(1024, 1024)
        const sc = dirL.shadow.camera
        sc.near = 1; sc.far = 30; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8
        scene.add(dirL)

        const greenPt = new THREE.PointLight(0x00e676, 2, 18)
        greenPt.position.set(0, 4, 0)
        scene.add(greenPt)

        const rimPt = new THREE.PointLight(accent ? new THREE.Color(accent).getHex() : 0x38bdf8, 0.5, 25)
        rimPt.position.set(-6, 2, -6)
        scene.add(rimPt)

        // Flange params
        const outerR = 3, innerR = 2.2, flangeH = 0.22, boltCount = 28
        const boltMidR = (outerR + innerR) / 2, boltHoleR = 0.07

        // Flange shape
        const flShape = new THREE.Shape()
        flShape.absarc(0, 0, outerR, 0, Math.PI * 2, false)
        const holeMain = new THREE.Path()
        holeMain.absarc(0, 0, innerR, 0, Math.PI * 2, true)
        flShape.holes.push(holeMain)
        for (let i = 0; i < boltCount; i++) {
          const a = (i / boltCount) * Math.PI * 2
          const bh = new THREE.Path()
          bh.absarc(Math.cos(a) * boltMidR, Math.sin(a) * boltMidR, boltHoleR, 0, Math.PI * 2, true)
          flShape.holes.push(bh)
        }

        const flGeo = new THREE.ExtrudeGeometry(flShape, { depth: flangeH, bevelEnabled: false })
        const flMat = new THREE.MeshStandardMaterial({ color: 0x7a8d99, metalness: 0.82, roughness: 0.28 })
        const flange = new THREE.Mesh(flGeo, flMat)
        flange.rotation.x = -Math.PI / 2
        flange.castShadow = true; flange.receiveShadow = true
        scene.add(flange)

        // Tower shell
        const towerGeo = new THREE.CylinderGeometry(Math.max(0.01, innerR - 0.02), Math.max(0.01, innerR - 0.02), 5, 48, 1, true)
        const towerMat = new THREE.MeshStandardMaterial({ color: 0x546a75, metalness: 0.65, roughness: 0.45, side: THREE.DoubleSide })
        const tower = new THREE.Mesh(towerGeo, towerMat)
        tower.position.y = -2.5; tower.receiveShadow = true
        scene.add(tower)

        // Ground
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x080e0b, roughness: 0.95, metalness: 0.05 }))
        ground.rotation.x = -Math.PI / 2; ground.position.y = -5.05; ground.receiveShadow = true
        scene.add(ground)
        const grid = new THREE.GridHelper(30, 60, 0x0d1f14, 0x0d1f14)
        grid.position.y = -5.04; scene.add(grid)

        // Section highlights
        const sectionMeshes = []
        const secColors = [0x00e676, 0x00bcd4, 0xffab00, 0xff5252]
        for (let s = 0; s < 4; s++) {
          const sg = new THREE.RingGeometry(Math.max(0.01, innerR + 0.06), Math.max(0.02, outerR - 0.06), 36, 1, (s / 4) * Math.PI * 2, Math.PI / 2)
          const sm = new THREE.MeshBasicMaterial({ color: secColors[s], transparent: true, opacity: 0, side: THREE.DoubleSide })
          const mesh = new THREE.Mesh(sg, sm)
          mesh.rotation.x = -Math.PI / 2; mesh.position.y = flangeH + 0.015; mesh.visible = false
          scene.add(mesh); sectionMeshes.push(mesh)
        }

        // Scan line
        const scanGeo = new THREE.BufferGeometry()
        const scanPos = new Float32Array(6)
        scanGeo.setAttribute('position', new THREE.BufferAttribute(scanPos, 3))
        const scanLine = new THREE.Line(scanGeo, new THREE.LineBasicMaterial({ color: 0x00e676 }))
        scanLine.visible = false; scene.add(scanLine)

        // Deviation map
        const devInR = innerR + 0.18, devOutR = outerR - 0.18
        const devFunc = (angle, nr) => 0.38 * Math.sin(2 * angle) * (0.3 + 0.7 * nr) + 0.22 * Math.cos(3 * angle + nr * 2.5) + 0.13 * Math.sin(angle * 5 + nr * 3.2)
        const devToColor = (d) => {
          const n = Math.max(0, Math.min(1, (d + 0.75) / 1.5))
          let r, g, b
          if (n < 0.25) { const t2 = n / 0.25; r = 0.2 * (1 - t2); g = 0.35 * (1 - t2) + 0.4 * t2; b = 1.0 * (1 - t2) + 0.3 * t2 }
          else if (n < 0.5) { const t2 = (n - 0.25) / 0.25; r = 0; g = 0.4 + 0.6 * t2; b = 0.3 * (1 - t2) }
          else if (n < 0.75) { const t2 = (n - 0.5) / 0.25; r = t2 * 0.85; g = 1.0 - 0.15 * t2; b = 0 }
          else { const t2 = (n - 0.75) / 0.25; r = 0.85 + 0.15 * t2; g = 0.85 - 0.85 * t2; b = 0 }
          return { r, g, b }
        }

        const devTSegs = 72, devPSegs = 8
        const devGeo = new THREE.RingGeometry(Math.max(0.01, devInR), Math.max(0.02, devOutR), devTSegs, devPSegs)
        const devPosArr = devGeo.attributes.position
        const devColArr = new Float32Array(devPosArr.count * 3)
        for (let j = 0; j <= devTSegs; j++) {
          for (let i = 0; i <= devPSegs; i++) {
            const idx = j * (devPSegs + 1) + i
            const angle = (j / devTSegs) * Math.PI * 2, nr = i / devPSegs
            const c = devToColor(devFunc(angle, nr))
            devColArr[idx * 3] = c.r; devColArr[idx * 3 + 1] = c.g; devColArr[idx * 3 + 2] = c.b
          }
        }
        devGeo.setAttribute('color', new THREE.BufferAttribute(devColArr, 3))
        const devMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide })
        const devMap = new THREE.Mesh(devGeo, devMat)
        devMap.rotation.x = -Math.PI / 2; devMap.position.y = flangeH + 0.02
        scene.add(devMap)

        // Wireframe deviation
        const wireSegs = 48, wireRings = 6
        const wireGeo = new THREE.RingGeometry(Math.max(0.01, devInR), Math.max(0.02, devOutR), wireSegs, wireRings)
        const wirePos = wireGeo.attributes.position
        for (let i = 0; i < wirePos.count; i++) {
          const x = wirePos.getX(i), y = wirePos.getY(i)
          const angle = Math.atan2(y, x), radius = Math.max(0.001, Math.sqrt(x * x + y * y))
          const nr = (radius - devInR) / Math.max(0.001, devOutR - devInR)
          wirePos.setZ(i, devFunc(angle, nr) * 0.6)
        }
        wireGeo.computeVertexNormals()
        const wireMat = new THREE.MeshBasicMaterial({ color: 0x00e676, wireframe: true, transparent: true, opacity: 0 })
        const wireMesh = new THREE.Mesh(wireGeo, wireMat)
        wireMesh.rotation.x = -Math.PI / 2; wireMesh.position.y = flangeH + 0.03
        scene.add(wireMesh)

        // Measurement points
        const mPoints = []
        const ptGeo = new THREE.SphereGeometry(Math.max(0.001, 0.028), 8, 6)
        const nCircles = 5, ptsPerCircle = 36
        for (let c = 0; c < nCircles; c++) {
          const r = devInR + (c / Math.max(1, nCircles - 1)) * (devOutR - devInR)
          for (let p = 0; p < ptsPerCircle; p++) {
            const a = (p / ptsPerCircle) * Math.PI * 2
            const mesh = new THREE.Mesh(ptGeo, new THREE.MeshBasicMaterial({ color: 0x00e676 }))
            mesh.position.set(Math.cos(a) * r, flangeH + 0.035, Math.sin(a) * r)
            mesh.visible = false; mesh.scale.set(0, 0, 0)
            scene.add(mesh); mPoints.push(mesh)
          }
        }

        // Laser
        const laserCore = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 10, 8), new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.7 }))
        laserCore.position.y = -5; laserCore.visible = false; scene.add(laserCore)
        const laserGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.12 }))
        laserGlow.position.y = -5; laserGlow.visible = false; scene.add(laserGlow)
        const spot = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0 }))
        spot.rotation.x = -Math.PI / 2; spot.position.y = flangeH + 0.04; spot.visible = false; scene.add(spot)

        // Particles
        const pCount = 250
        const pGeo2 = new THREE.BufferGeometry()
        const pPos = new Float32Array(pCount * 3)
        for (let i = 0; i < pCount; i++) { pPos[i * 3] = (Math.random() - 0.5) * 24; pPos[i * 3 + 1] = Math.random() * 12 - 4; pPos[i * 3 + 2] = (Math.random() - 0.5) * 24 }
        pGeo2.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
        const particles = new THREE.Points(pGeo2, new THREE.PointsMaterial({ color: 0x00e676, size: 0.025, transparent: true, opacity: 0.2, sizeAttenuation: true }))
        scene.add(particles)

        // Camera targets
        const camTargets = [
          { pos: new THREE.Vector3(5, 5.5, 5), look: new THREE.Vector3(0, 0.1, 0) },
          { pos: new THREE.Vector3(9, 3.5, 9), look: new THREE.Vector3(0, -0.8, 0) },
          { pos: new THREE.Vector3(0.2, 8.5, 0.2), look: new THREE.Vector3(0, 0.1, 0) },
          { pos: new THREE.Vector3(7, 1.2, 1), look: new THREE.Vector3(0, 0.3, 0) },
          { pos: new THREE.Vector3(4.5, 6, 4.5), look: new THREE.Vector3(0, 0.12, 0) },
          { pos: new THREE.Vector3(0.2, 7.5, 0.2), look: new THREE.Vector3(0, 0.1, 0) },
          { pos: new THREE.Vector3(6.5, 5.5, 6.5), look: new THREE.Vector3(0, 0.1, 0) },
        ]
        let curPos = camTargets[0].pos.clone(), curLook = camTargets[0].look.clone()
        let tgtPos = camTargets[0].pos.clone(), tgtLook = camTargets[0].look.clone()

        t.resetScene = () => {
          sectionMeshes.forEach(m => { m.visible = false; m.material.opacity = 0 })
          scanLine.visible = false
          devMat.opacity = 0; wireMat.opacity = 0
          laserCore.visible = false; laserGlow.visible = false; spot.visible = false; spot.material.opacity = 0
          if (legendEl) legendEl.classList.remove('vis')
          mPoints.forEach(p => { p.visible = false; p.scale.set(0, 0, 0) })
          flMat.color.setHex(0x7a8d99); flMat.emissive.setHex(0x000000)
          tower.visible = true; grid.visible = true
        }

        t.setupScene = (idx) => {
          switch (idx) {
            case 2: sectionMeshes.forEach(m => m.visible = true); break
            case 3: laserCore.visible = true; laserGlow.visible = true; spot.visible = true; break
            case 4: mPoints.forEach(p => p.visible = true); break
            case 5: if (legendEl) legendEl.classList.add('vis'); break
            case 6: devMat.opacity = 0.35; wireMat.opacity = 0.12; break
          }
        }

        let lastTs = 0
        const animate = (ts) => {
          if (destroyed) return
          animRef.current = requestAnimationFrame(animate)
          const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0.016
          lastTs = ts; gTimeRef.current += dt

          if (playRef.current) {
            timeRef.current += dt
            setTime(timeRef.current)
            if (timeRef.current >= SCENE_DUR) {
              const next = (sceneRef.current + 1) % SCENES.length
              sceneRef.current = next; timeRef.current = 0
              setCurScene(next); setTime(0)
              if (t.resetScene) t.resetScene()
              if (t.setupScene) t.setupScene(next)
              textEls.forEach(e2 => e2.classList.remove('on'))
              textEls[next]?.classList.add('on')
              if (counterEl) counterEl.innerHTML = `<span>${String(next + 1).padStart(2, '0')}</span> / ${String(SCENES.length).padStart(2, '0')}`
            }
          }

          curPos.lerp(tgtPos, dt * 2.2); curLook.lerp(tgtLook, dt * 2.2)
          camera.position.copy(curPos); camera.lookAt(curLook)
          flange.rotation.z = Math.sin(gTimeRef.current * 0.25) * 0.015

          const st = timeRef.current
          // Scene 2 - sections
          if (sceneRef.current === 2) {
            const cycDur = 1.3, pause = 0.6, totalCyc = cycDur * 4 + pause, ct = st % totalCyc
            for (let s = 0; s < 4; s++) {
              const start = s * cycDur
              if (ct >= start && ct < start + cycDur) {
                const p = (ct - start) / cycDur
                sectionMeshes[s].material.opacity = Math.max(0, Math.min(1, p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1))
              } else { sectionMeshes[s].material.opacity = 0 }
            }
            const activeSec = Math.floor(ct / cycDur)
            if (activeSec < 4) {
              scanLine.visible = true
              const sp = (ct - activeSec * cycDur) / cycDur
              const aStart = (activeSec / 4) * Math.PI * 2, aEnd = aStart + Math.PI / 2
              const curA = aStart + sp * (aEnd - aStart)
              const arr = scanLine.geometry.attributes.position.array
              const ri = innerR + 0.12, ro = outerR - 0.12
              arr[0] = Math.sin(curA) * ri; arr[1] = flangeH + 0.025; arr[2] = Math.cos(curA) * ri
              arr[3] = Math.sin(curA) * ro; arr[4] = flangeH + 0.025; arr[5] = Math.cos(curA) * ro
              scanLine.geometry.attributes.position.needsUpdate = true
            } else { scanLine.visible = false }
          }
          // Scene 3 - laser
          if (sceneRef.current === 3) {
            const pulse = Math.sin(st * 5) * 0.25
            laserCore.material.opacity = 0.55 + pulse; laserGlow.material.opacity = 0.08 + pulse * 0.3; spot.material.opacity = 0.35 + pulse * 0.5
            const sway = Math.sin(st * 1.2) * 0.03
            laserCore.rotation.z = sway; laserGlow.rotation.z = sway
            spot.position.x = Math.sin(sway) * 2.5; spot.position.z = Math.cos(sway) * 2.5
          }
          // Scene 4 - points
          if (sceneRef.current === 4) {
            const total = mPoints.length, rate = total / 3.5
            for (let i = 0; i < total; i++) {
              const targetT = i / rate
              if (st >= targetT) {
                const age = st - targetT, sc = Math.min(1, age * 4)
                const pulse = 1 + Math.sin(age * 4 + i * 0.08) * 0.15
                mPoints[i].scale.set(sc * pulse, sc * pulse, sc * pulse)
              }
            }
          }
          // Scene 5 - dev map
          if (sceneRef.current === 5) {
            if (st < 1) { devMat.opacity = Math.min(0.82, st * 0.82); wireMat.opacity = Math.min(0.3, st * 0.3) }
            wireMesh.position.y = flangeH + 0.03 + Math.sin(gTimeRef.current * 1.5) * 0.02
          }
          // Scene 6 - summary
          if (sceneRef.current === 6) {
            const breathe = Math.sin(gTimeRef.current * 1.2) * 0.05
            devMat.opacity = 0.3 + breathe; wireMat.opacity = 0.1 + breathe * 0.5
            flMat.emissive.setHex(0x002211)
          }

          // Particles
          const pp = pGeo2.attributes.position.array
          for (let i = 0; i < pCount; i++) { pp[i * 3 + 1] += dt * 0.08; if (pp[i * 3 + 1] > 8) pp[i * 3 + 1] = -4 }
          pGeo2.attributes.position.needsUpdate = true
          greenPt.intensity = 2 + Math.sin(gTimeRef.current * 2.5) * 0.35

          // Progress
          if (pfEl) {
            const elapsed = sceneRef.current * SCENE_DUR + Math.min(timeRef.current, SCENE_DUR)
            pfEl.style.width = ((elapsed / TOTAL) * 100) + '%'
            const mm = Math.floor(elapsed / 60), ss = Math.floor(elapsed % 60)
            const tmm = Math.floor(TOTAL / 60), tss = Math.floor(TOTAL % 60)
            tdEl.textContent = `${mm}:${String(ss).padStart(2, '0')} / ${tmm}:${String(tss).padStart(2, '0')}`
          }

          renderer.render(scene, camera)
        }

        animRef.current = requestAnimationFrame(animate)

        // Resize
        const onResize = () => {
          camera.aspect = el.clientWidth / el.clientHeight
          camera.updateProjectionMatrix()
          renderer.setSize(el.clientWidth, el.clientHeight)
        }
        window.addEventListener('resize', onResize)

        // Cleanup
        return () => {
          destroyed = true
          window.removeEventListener('resize', onResize)
          if (animRef.current) cancelAnimationFrame(animRef.current)
          renderer.dispose()
          scene.traverse(obj => {
            if (obj.geometry) obj.geometry.dispose()
            if (obj.material) { if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose()); else obj.material.dispose() }
          })
        }
      })
    }

    el.appendChild(script)

    return () => { destroyed = true }
  }, [accent])

  const fmtTime = (t) => {
    const total = SCENES.length * SCENE_DUR
    const el = curScene * SCENE_DUR + Math.min(t, SCENE_DUR)
    const mm = Math.floor(el / 60), ss = Math.floor(el % 60)
    const tmm = Math.floor(total / 60), tss = Math.floor(total % 60)
    return `${mm}:${String(ss).padStart(2, '0')} / ${tmm}:${String(tss).padStart(2, '0')}`
  }

  const sc = SCENES[curScene]

  return (
    <div ref={containerRef} className="fixed inset-0 bg-[#060a08] overflow-hidden" style={{ fontFamily: "'Source Sans 3', sans-serif", color: '#dfe8e2' }}>
      {/* Grid BG */}
      <div className="fixed inset-0 z-[1] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(0,230,118,0.035) 1px,transparent 1px),linear-gradient(90deg,rgba(0,230,118,0.035) 1px,transparent 1px)', backgroundSize: '50px 50px' }} />
      <div className="fixed inset-0 z-[2] pointer-events-none" style={{ background: 'radial-gradient(ellipse at center,transparent 45%,rgba(6,10,8,0.8) 100%)' }} />

      {/* Canvas */}
      <div className="ff3d-canvas fixed inset-0 z-0" />

      {/* Fade overlay */}
      <div className="ff3d-fade fixed inset-0 z-[5] pointer-events-none" style={{ background: '#060a08', opacity: 0, transition: 'opacity 0.35s ease' }} />

      {/* Back button */}
      {onBack && (
        <button onClick={onBack} className="fixed top-5 left-5 z-30 w-9 h-9 rounded-lg bg-[#0c1610] border border-[#172a1e] flex items-center justify-center text-[#5e7568] hover:text-[#00e676] hover:border-[#00e676]/40 transition-all text-sm">
          ←
        </button>
      )}

      {/* Counter */}
      <div className="ff3d-counter fixed top-6 right-7 z-20" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.8rem', color: '#172a1e', fontWeight: 600, letterSpacing: '1px' }}>
        <span style={{ color: '#00e676', fontSize: '1.4rem' }}>{String(curScene + 1).padStart(2, '0')}</span> / {String(SCENES.length).padStart(2, '0')}
      </div>

      {/* Text overlays */}
      <div className="fixed inset-0 flex items-center z-10 pointer-events-none" style={{ paddingBottom: '80px' }}>
        <div style={{ maxWidth: '460px', marginLeft: '56px', marginRight: '16px' }}>
          {SCENES.map((s, i) => (
            <div key={i} className={`ff3d-scene ${i === curScene ? 'on' : ''}`} style={{ opacity: i === curScene ? 1 : 0, transform: i === curScene ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 0.7s ease, transform 0.7s ease', display: i === curScene ? 'block' : 'none' }}>
              {s.tag && <div style={{ display: 'inline-block', padding: '3px 14px', border: '1px solid #00e676', color: '#00e676', fontFamily: 'Rajdhani,sans-serif', fontWeight: 600, fontSize: '0.8rem', borderRadius: '3px', marginBottom: '0.9rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{s.tag}</div>}
              <h1 style={{ fontFamily: 'Rajdhani,sans-serif', fontWeight: 700, fontSize: '2.6rem', lineHeight: 1.08, color: '#dfe8e2', marginBottom: '0.9rem', textShadow: '0 2px 30px rgba(0,230,118,0.1)' }}>{s.title}</h1>
              {s.desc && <p style={{ fontSize: '1.1rem', lineHeight: 1.75, color: '#5e7568', marginBottom: '0.4rem' }}>
                {s.hl1 && <span style={{ color: '#dfe8e2', fontWeight: 600 }}>{s.hl1}</span>}
                {s.ac && <span style={{ color: '#00e676', fontWeight: 600 }}>{s.ac}</span>}
                {s.desc.replace(s.hl1 || '', '').replace(s.ac || '', '')}
              </p>}
              {s.bullets && <ul style={{ listStyle: 'none', padding: 0 }}>
                {s.bullets.map((b, j) => (
                  <li key={j} style={{ position: 'relative', paddingLeft: '22px', marginBottom: '0.55rem', fontSize: '1.05rem', color: '#5e7568', lineHeight: 1.65 }}>
                    <span style={{ content: '""', position: 'absolute', left: 0, top: '9px', width: '7px', height: '7px', borderRadius: '2px', background: '#00e676', transform: 'rotate(45deg)', display: 'inline-block' }} />
                    {b.hl && <span style={{ color: '#dfe8e2', fontWeight: 600 }}>{b.hl}</span>}
                    {b.ac && <span style={{ color: '#00e676', fontWeight: 600 }}>{b.ac}</span>}
                    {b.text2}
                    {b.hl2 && <span style={{ color: '#dfe8e2', fontWeight: 600 }}>{b.hl2}</span>}
                    {b.text3}
                  </li>
                ))}
              </ul>}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="ff3d-legend fixed right-7 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center" style={{ opacity: 0, transition: 'opacity 0.6s', pointerEvents: 'none' }}>
        <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.7rem', color: '#5e7568', margin: '4px 0', fontWeight: 500 }}>+Max</div>
        <div style={{ width: '14px', height: '180px', borderRadius: '7px', background: 'linear-gradient(to bottom,#ff2222,#ffaa00,#00e676,#00aaff,#3355ff)' }} />
        <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.7rem', color: '#5e7568', margin: '4px 0', fontWeight: 500 }}>-Max</div>
      </div>

      {/* Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-50" style={{ background: 'linear-gradient(transparent,rgba(6,10,8,0.97) 60%)', padding: '36px 20px 14px' }}>
        <div className="w-full h-[3px] rounded-sm cursor-pointer mb-2.5 transition-all hover:h-[5px]" style={{ background: '#172a1e' }} onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
          const targetT = pct * TOTAL
          const targetScene = Math.min(SCENES.length - 1, Math.floor(targetT / SCENE_DUR))
          goToScene(targetScene)
          timeRef.current = targetT - targetScene * SCENE_DUR
        }}>
          <div className="ff3d-pfill h-full rounded-sm" style={{ width: `${((curScene * SCENE_DUR + Math.min(time, SCENE_DUR)) / TOTAL) * 100}%`, background: '#00e676', boxShadow: '0 0 8px rgba(0,230,118,0.4)', transition: 'width 0.08s linear' }} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <button onClick={() => setPlaying(!playing)} className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[#dfe8e2] text-lg transition-all hover:bg-[rgba(0,230,118,0.12)] hover:text-[#00e676]" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              {playing ? '⏸' : '▶'}
            </button>
            <span className="ff3d-time" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.85rem', color: '#5e7568', fontWeight: 500, minWidth: '90px' }}>{fmtTime(time)}</span>
          </div>
          <div className="flex gap-1.5 items-center">
            {SCENES.map((_, i) => (
              <div key={i} onClick={() => goToScene(i)} className="w-[7px] h-[7px] rounded-full cursor-pointer transition-all" style={{ background: i === curScene ? '#00e676' : '#172a1e', boxShadow: i === curScene ? '0 0 10px rgba(0,230,118,0.5)' : 'none', transform: i === curScene ? 'scale(1.3)' : 'scale(1)' }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}