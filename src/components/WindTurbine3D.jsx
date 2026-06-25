import { useEffect, useRef, useState, useCallback } from 'react'

const SCENES = [
  { tag: 'Renewable Energy', title: 'The Windmills of the Third Millennium', desc: 'Wind turbines use air currents to produce a valuable resource: electricity. A small engineering masterpiece that appears simple at first glance.' },
  { title: 'Main Components', bullets: [
    { pre: 'Tower', hl: ' — 80 to 115 meters high' },
    { pre: 'Nacelle', hl: ' — houses all mechanisms' },
    { pre: 'Rotor', hl: ' — hub with three blades, 90–150m diameter' },
    { text: 'Blades: ', ac: '10 to 85 meters', text2: ' long each' }
  ]},
  { title: 'Why So Tall?', desc1: 'Wind speed ', hl: 'increases with distance from the ground', text: '. Higher altitude means stronger, more consistent winds.', desc2: 'The tower raises the nacelle toward the sky where the real wind energy is.' },
  { title: 'The Rotor', desc1: 'A rotor between ', ac: '90 and 150 meters', text: ' in diameter captures the wind\'s kinetic energy across a massive swept area.', desc2: 'Three blades are attached to a central hub at the front of the nacelle.' },
  { title: 'Wind Activates the Rotor', desc1: 'The rotor starts working only when wind exceeds ', ac: '10 km/h', text: '. A yaw system positions the nacelle to face the wind direction.', desc2: 'The turbine shuts down at speeds over ', hl: '90 km/h', text2: ' for safety.' },
  { title: 'Operating Speed Range', bullets: [
    { text: 'Below ', ac2: '10 km/h', text2: ' — not enough force to start.' },
    { text: 'Between ', ac2: '10–90 km/h', text2: ' — optimal power generation.' },
    { text: 'Above ', hl: '90 km/h', text2: ' — emergency shutdown for safety.' }
  ]},
  { title: 'From Wind to Electricity', desc: 'Wind\'s ', ac2: 'kinetic energy', text: ' is converted into ', ac: 'mechanical energy', text2: ' by the rotor, then into ', hl: 'electrical energy', text3: ' by the generator.' },
  { title: 'The Gearbox', desc: 'Transforms the blades\' slow rotation of ', ac: '18–25 RPM', text: ' into fast rotation up to ', hl: '1,800 RPM', text2: ' to drive the electric generator efficiently.' },
  { title: 'To the Power Grid', desc: 'A ', ac: 'transformer', text: ' modifies the electricity\'s characteristics for grid compatibility. Control systems continuously monitor all parameters.' },
  { title: 'Wind Farms', desc: 'Each wind farm is autonomously connected to the electric grid, taking up very little land relative to its renewable energy production capacity.' }
]

const ENERGY_STEPS = [
  { icon: 'fa-wind', label: 'Wind', sub: 'Kinetic Energy' },
  { icon: 'fa-fan', label: 'Rotor', sub: 'Mechanical' },
  { icon: 'fa-cogs', label: 'Gearbox', sub: '18-25 → 1800 RPM' },
  { icon: 'fa-bolt', label: 'Generator', sub: 'Electrical' },
  { icon: 'fa-plug', label: 'Transformer', sub: 'Grid Ready' },
  { icon: 'fa-tower-broadcast', label: 'Grid', sub: 'Power Supply' }
]

export default function WindTurbine3D({ accent = '#e8a045', onBack }) {
  const containerRef = useRef(null)
  const [curScene, setCurScene] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [time, setTime] = useState(0)
  const [windSpeed, setWindSpeed] = useState(0)
  const sceneRef = useRef(0)
  const timeRef = useRef(0)
  const playRef = useRef(true)
  const gTimeRef = useRef(0)
  const threeRef = useRef({})
  const animRef = useRef(null)

  useEffect(() => { playRef.current = playing }, [playing])
  useEffect(() => { sceneRef.current = curScene }, [curScene])

  const SCENE_DUR = 6, TOTAL = SCENES.length * SCENE_DUR

  const goToScene = useCallback((idx) => {
    if (idx < 0 || idx >= SCENES.length) return
    const t = threeRef.current
    if (!t.fdEl) return
    t.fdEl.classList.add('on')
    setTimeout(() => {
      sceneRef.current = idx; timeRef.current = 0
      setCurScene(idx); setTime(0); setWindSpeed(0)
      if (t.applyScene) t.applyScene(idx)
      setTimeout(() => { if (t.fdEl) t.fdEl.classList.remove('on') }, 120)
    }, 350)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/three@0.160.0/build/three.module.js'
    script.type = 'module'
    let destroyed = false

    script.onload = () => {
      if (destroyed) return
      import('https://unpkg.com/three@0.160.0/build/three.module.js').then(THREE => {
        if (destroyed) return

        const fdEl = el.querySelector('.wt3d-fade')
        const pfEl = el.querySelector('.wt3d-pfill')
        const tdEl = el.querySelector('.wt3d-time')
        const counterEl = el.querySelector('.wt3d-counter')
        const edEl = el.querySelector('.wt3d-ed')
        const sgEl = el.querySelector('.wt3d-sg')
        const sgvEl = el.querySelector('.wt3d-sgv')
        const sgfEl = el.querySelector('.wt3d-sgf')
        const textEls = el.querySelectorAll('.wt3d-scene')
        const edSteps = el.querySelectorAll('.wt3d-eds')

        const t = threeRef.current
        t.fdEl = fdEl

        const scene = new THREE.Scene()
        scene.fog = new THREE.FogExp2(0x060b14, 0.018)
        const camera = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.1, 150)
        camera.position.set(14, 7, 14)
        const renderer = new THREE.WebGLRenderer({ antialias: true })
        renderer.setSize(el.clientWidth, el.clientHeight)
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.05
        renderer.setClearColor(0x060b14, 1)
        el.querySelector('.wt3d-canvas').appendChild(renderer.domElement)

        // Lights
        scene.add(new THREE.AmbientLight(0x203040, 0.6))
        const dL = new THREE.DirectionalLight(0xffeedd, 1.2)
        dL.position.set(8, 15, 6); dL.castShadow = true; dL.shadow.mapSize.set(1024, 1024)
        const sc = dL.shadow.camera; sc.near = 1; sc.far = 40; sc.left = -12; sc.right = 12; sc.top = 15; sc.bottom = -3
        scene.add(dL)
        const aPt = new THREE.PointLight(new THREE.Color(accent).getHex(), 0.6, 20); aPt.position.set(0, 10, 0); scene.add(aPt)
        const bPt = new THREE.PointLight(0x22d3a8, 0.3, 25); bPt.position.set(-8, 3, -8); scene.add(bPt)

        // Materials
        const mTower = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 0.5, roughness: 0.45 })
        const mNac = new THREE.MeshStandardMaterial({ color: 0xd8dfe6, metalness: 0.6, roughness: 0.35 })
        const mNacT = mNac.clone(); mNacT.transparent = true; mNacT.opacity = 0.25; mNacT.side = THREE.DoubleSide
        const mHub = new THREE.MeshStandardMaterial({ color: 0xa0a8b0, metalness: 0.7, roughness: 0.3 })
        const mBlade = new THREE.MeshStandardMaterial({ color: 0xe8ecf0, metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide })

        // Blade geometry
        const mkBlade = (len, rW, tW, th) => {
          const geo = new THREE.BoxGeometry(rW, th, len, 1, 1, 20)
          const pos = geo.attributes.position
          for (let i = 0; i < pos.count; i++) {
            let z = pos.getZ(i); z += len / 2; pos.setZ(i, z)
            const tt = z / len
            const w = rW * (1 - tt * tt) + tW * tt * tt
            pos.setX(i, (pos.getX(i) > 0 ? 1 : -1) * w / 2)
            const h = th * (1 - tt * 0.75)
            pos.setY(i, (pos.getY(i) > 0 ? 1 : -1) * h / 2)
            const tw = 0.12 + tt * 0.45
            const nx = pos.getX(i) * Math.cos(tw) - pos.getY(i) * Math.sin(tw)
            const ny = pos.getX(i) * Math.sin(tw) + pos.getY(i) * Math.cos(tw)
            pos.setX(i, nx); pos.setY(i, ny)
          }
          geo.computeVertexNormals(); return geo
        }

        const TW_H = 10, NAC_L = 3.8, NAC_W = 2, NAC_HT = 1.4, HUB_R = 0.65, BL_LEN = 5.5
        const tG = new THREE.Group()

        // Tower
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, TW_H, 16), mTower)
        tw.position.y = TW_H / 2; tw.castShadow = true; tw.receiveShadow = true; tG.add(tw)

        // Nacelle
        const nGeo = new THREE.BoxGeometry(NAC_W, NAC_HT, NAC_L, 10, 1, 1)
        const nP = nGeo.attributes.position
        for (let i = 0; i < nP.count; i++) {
          const z = nP.getZ(i), tt = (z + NAC_L / 2) / NAC_L
          nP.setX(i, nP.getX(i) * (1 - tt * 0.22)); nP.setY(i, nP.getY(i) * (1 - tt * 0.18))
        }
        nGeo.computeVertexNormals()
        const nacM = new THREE.Mesh(nGeo, mNac)
        nacM.position.set(0, TW_H, -NAC_L / 2 + 0.3); nacM.castShadow = true; nacM.receiveShadow = true; tG.add(nacM)

        // Nacelle internals
        const intG = new THREE.Group(); intG.position.set(0, TW_H, -NAC_L / 2 + 0.3)
        const inShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0x22d3a8, metalness: 0.7, roughness: 0.3 }))
        inShaft.rotation.x = Math.PI / 2; inShaft.position.z = 1; intG.add(inShaft)
        const gbBox = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 1), new THREE.MeshStandardMaterial({ color: 0xf5a623, metalness: 0.6, roughness: 0.4 }))
        gbBox.position.set(0, 0, -0.3); intG.add(gbBox)
        const gear1 = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 }))
        gear1.position.set(0, 0.1, 0.2); intG.add(gear1)
        const gear2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 12), new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 }))
        gear2.position.set(0.2, 0.1, -0.1); gear2.rotation.y = Math.PI / 2; intG.add(gear2)
        const outShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xf5a623, metalness: 0.7, roughness: 0.3 }))
        outShaft.rotation.x = Math.PI / 2; outShaft.position.z = -1.2; intG.add(outShaft)
        const gen = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0xff6b35, metalness: 0.65, roughness: 0.35 }))
        gen.rotation.x = Math.PI / 2; gen.position.z = -1.8; intG.add(gen)
        const trans = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), new THREE.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.5, roughness: 0.4 }))
        trans.position.set(0, 0, -2.5); intG.add(trans)
        intG.visible = false; tG.add(intG)

        // Energy particles
        const enParts = []
        for (let i = 0; i < 25; i++) {
          const pm = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0x22d3a8 }))
          pm.visible = false; intG.add(pm); enParts.push({ m: pm, t: Math.random(), sp: 0.12 + Math.random() * 0.08 })
        }

        // Hub
        const hubM = new THREE.Mesh(new THREE.CylinderGeometry(HUB_R, HUB_R, 0.5, 20), mHub)
        hubM.rotation.x = Math.PI / 2; hubM.position.set(0, TW_H, 0.85); tG.add(hubM)

        // Rotor
        const rG = new THREE.Group(); rG.position.set(0, TW_H, 1.1)
        const blGeo = mkBlade(BL_LEN, 0.85, 0.1, 0.07)
        for (let i = 0; i < 3; i++) {
          const pivot = new THREE.Object3D(); pivot.rotation.z = (i / 3) * Math.PI * 2
          const blade = new THREE.Mesh(blGeo, mBlade); blade.castShadow = true
          blade.rotation.y = Math.PI / 2; blade.position.x = HUB_R; pivot.add(blade)
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.8 }))
          tip.position.z = BL_LEN; blade.add(tip)
          rG.add(pivot)
        }
        tG.add(rG)

        // Warning light
        const warnL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 1 }))
        warnL.position.set(0, TW_H + NAC_HT / 2 + 0.2, -NAC_L / 2 + 0.3); tG.add(warnL)
        scene.add(tG)

        // Wind particles
        const wCt = 350; const wGeo = new THREE.BufferGeometry()
        const wP = new Float32Array(wCt * 3), wV = new Float32Array(wCt)
        for (let i = 0; i < wCt; i++) { wP[i * 3] = Math.random() * 35 - 5; wP[i * 3 + 1] = Math.random() * 16 - 2; wP[i * 3 + 2] = Math.random() * 22 - 11; wV[i] = 4 + Math.random() * 5 }
        wGeo.setAttribute('position', new THREE.BufferAttribute(wP, 3))
        const wMat = new THREE.PointsMaterial({ color: 0x22d3a8, size: 0.06, transparent: true, opacity: 0, sizeAttenuation: true })
        const wPts = new THREE.Points(wGeo, wMat); scene.add(wPts)

        // Ground
        const gnd = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x0a1208, roughness: 0.95 }))
        gnd.rotation.x = -Math.PI / 2; gnd.position.y = -0.05; gnd.receiveShadow = true; scene.add(gnd)
        const grid = new THREE.GridHelper(50, 80, 0x0d1a12, 0x0d1a12); scene.add(grid)

        // Stars
        const stCt = 600; const stGeo = new THREE.BufferGeometry(); const stP = new Float32Array(stCt * 3)
        for (let i = 0; i < stCt; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.45, r = 55 + Math.random() * 15; stP[i * 3] = r * Math.sin(ph) * Math.cos(th); stP[i * 3 + 1] = r * Math.cos(ph); stP[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) }
        stGeo.setAttribute('position', new THREE.BufferAttribute(stP, 3))
        scene.add(new THREE.Points(stGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, sizeAttenuation: true, transparent: true, opacity: 0.7 })))

        // Farm turbines
        const farmG = new THREE.Group(); farmG.visible = false
        const mkFarm = (x, z, h, sc) => {
          const g = new THREE.Group()
          const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, h, 8), mTower); ft.position.y = h / 2; g.add(ft)
          const fn = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 1), mNac); fn.position.set(0, h, -0.4); g.add(fn)
          const rg = new THREE.Group(); rg.position.set(0, h, 0.1)
          for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2 * sc, 0.015), mBlade); bl.position.y = 1.1 * sc; const pv = new THREE.Object3D(); pv.rotation.z = (i / 3) * Math.PI * 2; pv.add(bl); rg.add(pv) }
          g.add(rg); g.position.set(x, 0, z); g.userData.rg = rg; return g
        }
        const fts = [mkFarm(-15, 0, 9, 0.9), mkFarm(-25, 12, 10, 1), mkFarm(-10, -18, 8.5, 0.85), mkFarm(-30, -8, 9.5, 0.95), mkFarm(-20, 25, 10.5, 1.05)]
        fts.forEach(f => farmG.add(f)); scene.add(farmG)

        // Env particles
        const epCt = 150; const epGeo = new THREE.BufferGeometry(); const epP = new Float32Array(epCt * 3)
        for (let i = 0; i < epCt; i++) { epP[i * 3] = (Math.random() - 0.5) * 30; epP[i * 3 + 1] = Math.random() * 14 - 2; epP[i * 3 + 2] = (Math.random() - 0.5) * 30 }
        epGeo.setAttribute('position', new THREE.BufferAttribute(epP, 3))
        const envPts = new THREE.Points(epGeo, new THREE.PointsMaterial({ color: new THREE.Color(accent).getHex(), size: 0.02, transparent: true, opacity: 0.15, sizeAttenuation: true }))
        scene.add(envPts)

        // Camera targets
        const camT = [
          { p: [14, 7, 14], l: [0, 5, 0] }, { p: [10, 5.5, 13], l: [0, 6.5, 0] },
          { p: [4, 2.5, 12], l: [0, 9, 0] }, { p: [0, 10.5, 17], l: [0, 10.5, 0] },
          { p: [15, 7, 7], l: [0, 7.5, 0] }, { p: [14, 6.5, 8], l: [0, 7, 0] },
          { p: [7, 11, 9], l: [0, 10.2, 0] }, { p: [5, 11.5, 7], l: [0, 10.2, 0] },
          { p: [11, 7, 11], l: [0, 6, 0] }, { p: [30, 12, 30], l: [-8, 4, -5] }
        ]
        let cP = new THREE.Vector3(...camT[0].p), cL = new THREE.Vector3(...camT[0].l)
        let tP = cP.clone(), tL = cL.clone()
        let bladeSpd = 0.12, bladeTgt = 0.12

        const scCfg = [
          { wind: false, diag: -1, gauge: false, farm: false, nacT: false, bspd: 0.12 },
          { wind: false, diag: -1, gauge: false, farm: false, nacT: false, bspd: 0.06 },
          { wind: false, diag: -1, gauge: false, farm: false, nacT: false, bspd: 0.05 },
          { wind: false, diag: -1, gauge: false, farm: false, nacT: false, bspd: 0.08 },
          { wind: true, diag: -1, gauge: false, farm: false, nacT: false, bspd: 0.55 },
          { wind: true, diag: -1, gauge: true, farm: false, nacT: false, bspd: 0 },
          { wind: false, diag: 0, gauge: false, farm: false, nacT: true, bspd: 0.35 },
          { wind: false, diag: 2, gauge: false, farm: false, nacT: true, bspd: 0.35 },
          { wind: false, diag: 4, gauge: false, farm: false, nacT: true, bspd: 0.3 },
          { wind: true, diag: -1, gauge: false, farm: true, nacT: false, bspd: 0.45 }
        ]

        t.applyScene = (idx) => {
          const cfg = scCfg[idx]
          tP.set(...camT[idx].p); tL.set(...camT[idx].l); bladeTgt = cfg.bspd
          wMat.opacity = cfg.wind ? 0.4 : 0
          if (edEl) edEl.style.opacity = cfg.diag >= 0 ? '1' : '0'
          if (sgEl) sgEl.style.opacity = cfg.gauge ? '1' : '0'
          intG.visible = cfg.nacT; nacM.material = cfg.nacT ? mNacT : mNac
          farmG.visible = cfg.farm; tG.visible = !cfg.farm
          enParts.forEach(ep => ep.m.visible = cfg.nacT)
          edSteps.forEach((es, i) => es.style.borderColor = cfg.diag >= 0 && i <= cfg.diag ? accent : '#182838')
          edSteps.forEach((es, i) => {
            const icon = es.querySelector('i'); const sp = es.querySelector('span')
            if (cfg.diag >= 0 && i <= cfg.diag) { if (icon) icon.style.color = accent; if (sp) sp.style.color = '#e4eaf0' }
            else { if (icon) icon.style.color = '#5e7080'; if (sp) sp.style.color = '#5e7080' }
          })
        }

        let lastTs = 0
        const animate = (ts) => {
          if (destroyed) return
          animRef.current = requestAnimationFrame(animate)
          const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0.016
          lastTs = ts; gTimeRef.current += dt

          if (playRef.current) {
            timeRef.current += dt; setTime(timeRef.current)
            if (timeRef.current >= SCENE_DUR) {
              const next = (sceneRef.current + 1) % SCENES.length
              sceneRef.current = next; timeRef.current = 0
              setCurScene(next); setTime(0); setWindSpeed(0)
              if (t.applyScene) t.applyScene(next)
              textEls.forEach(e2 => e2.classList.remove('on'))
              textEls[next]?.classList.add('on')
              if (counterEl) counterEl.innerHTML = `<span>${String(next + 1).padStart(2, '0')}</span> / ${String(SCENES.length).padStart(2, '0')}`
            }
          }

          cP.lerp(tP, dt * 2); cL.lerp(tL, dt * 2)
          camera.position.copy(cP); camera.lookAt(cL)
          bladeSpd += (bladeTgt - bladeSpd) * dt * 2.5
          rG.rotation.z += bladeSpd * dt

          const st = timeRef.current
          const cfg = scCfg[sceneRef.current]

          // Wind particles
          if (cfg.wind) {
            const wp = wGeo.attributes.position.array
            for (let i = 0; i < wCt; i++) {
              wp[i * 3] -= wV[i] * dt
              if (wp[i * 3] < 0 && wp[i * 3] > -3 && Math.abs(wp[i * 3 + 1] - TW_H) < BL_LEN) { wp[i * 3] -= wV[i] * dt * 0.3; wp[i * 3 + 2] += (Math.random() - 0.5) * dt * 2 }
              if (wp[i * 3] < -8) { wp[i * 3] = 30; wp[i * 3 + 1] = Math.random() * 16 - 2; wp[i * 3 + 2] = Math.random() * 22 - 11 }
            }
            wGeo.attributes.position.needsUpdate = true
          }

          // Speed gauge
          if (cfg.gauge) {
            const cyc = 5.5, ct = st % cyc
            let spd
            if (ct < 1) spd = ct / 1 * 110
            else if (ct < 4.5) spd = 110
            else spd = (1 - (ct - 4.5) / 1) * 110
            setWindSpeed(Math.round(spd))
            if (sgfEl) { sgfEl.style.width = (spd / 120 * 100) + '%'; sgfEl.style.background = spd > 90 ? '#ff3333' : spd > 10 ? '#22d3a8' : accent }
            bladeTgt = spd > 10 && spd < 90 ? 0.55 : 0
          }

          // Nacelle internals
          if (cfg.nacT) {
            enParts.forEach(ep => {
              ep.t += ep.sp * dt; if (ep.t > 1) ep.t -= 1
              ep.m.position.set(0, 0, 1.5 + (-4.5) * ep.t)
              if (ep.t < 0.25) ep.m.material.color.setHex(0x22d3a8)
              else if (ep.t < 0.5) ep.m.material.color.setHex(0x00e676)
              else if (ep.t < 0.75) ep.m.material.color.setHex(new THREE.Color(accent).getHex())
              else ep.m.material.color.setHex(0xff6b35)
            })
            gear1.rotation.z = gTimeRef.current * 2; gear2.rotation.y = gTimeRef.current * 6
            inShaft.rotation.z = gTimeRef.current * 0.5; outShaft.rotation.z = gTimeRef.current * 5
          }

          // Farm
          if (cfg.farm) fts.forEach(f => { if (f.userData.rg) f.userData.rg.rotation.z += 0.4 * dt })

          // Energy diagram step progression
          if (cfg.diag >= 0) {
            const stepDur = SCENE_DUR / 6
            const prog = Math.min(5, Math.floor(st / stepDur))
            edSteps.forEach((es, i) => {
              const on = i <= prog
              es.style.borderColor = on ? accent : '#182838'
              const icon = es.querySelector('i'); const sp = es.querySelector('span')
              if (icon) icon.style.color = on ? accent : '#5e7080'
              if (sp) sp.style.color = on ? '#e4eaf0' : '#5e7080'
            })
          }

          // Env particles
          const ep = epGeo.attributes.position.array
          for (let i = 0; i < epCt; i++) { ep[i * 3 + 1] += dt * 0.06; if (ep[i * 3 + 1] > 12) ep[i * 3 + 1] = -2 }
          epGeo.attributes.position.needsUpdate = true

          warnL.material.opacity = Math.sin(gTimeRef.current * 3) > 0.6 ? 1 : 0.1
          aPt.intensity = 0.6 + Math.sin(gTimeRef.current * 2) * 0.15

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
        const onResize = () => { camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(el.clientWidth, el.clientHeight) }
        window.addEventListener('resize', onResize)

        return () => {
          destroyed = true; window.removeEventListener('resize', onResize)
          if (animRef.current) cancelAnimationFrame(animRef.current)
          renderer.dispose()
          scene.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) { if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose()); else obj.material.dispose() } })
        }
      })
    }

    el.appendChild(script)
    return () => { destroyed = true }
  }, [accent])

  const fmtTime = () => {
    const el = curScene * SCENE_DUR + Math.min(time, SCENE_DUR)
    const mm = Math.floor(el / 60), ss = Math.floor(el % 60)
    const tmm = Math.floor(TOTAL / 60), tss = Math.floor(TOTAL % 60)
    return `${mm}:${String(ss).padStart(2, '0')} / ${tmm}:${String(tss).padStart(2, '0')}`
  }

  const sc = SCENES[curScene]

  return (
    <div ref={containerRef} className="fixed inset-0 overflow-hidden" style={{ background: '#060b14', fontFamily: "'Source Sans 3',sans-serif", color: '#e4eaf0' }}>
      <div className="wt3d-canvas fixed inset-0 z-0" />
      <div className="fixed inset-0 z-[2] pointer-events-none" style={{ background: 'radial-gradient(ellipse at center,transparent 35%,rgba(6,11,20,.85) 100%)' }} />
      <div className="wt3d-fade fixed inset-0 z-[5] pointer-events-none" style={{ background: '#060b14', opacity: 0, transition: 'opacity 0.35s' }} />

      {onBack && (
        <button onClick={onBack} className="fixed top-5 left-5 z-30 w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all" style={{ background: 'rgba(12,20,32,0.9)', border: '1px solid #182838', color: '#5e7080' }}
          onMouseEnter={e => { e.target.style.color = accent; e.target.style.borderColor = accent + '60' }}
          onMouseLeave={e => { e.target.style.color = '#5e7080'; e.target.style.borderColor = '#182838' }}>
          ←
        </button>
      )}

      <div className="fixed top-5 left-28 z-25" style={{ fontFamily: 'Rajdhani,sans-serif', fontWeight: 700, fontSize: '0.85rem', color: accent, letterSpacing: '3px', textTransform: 'uppercase', opacity: 0.8 }}>
        Wind Power
        <div style={{ width: '30px', height: '2px', background: accent, marginTop: '3px', opacity: 0.5 }} />
      </div>

      <div className="wt3d-counter fixed top-5 right-7 z-25" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.75rem', color: '#182838', fontWeight: 600, letterSpacing: '1px' }}>
        <span style={{ color: accent, fontSize: '1.3rem' }}>{String(curScene + 1).padStart(2, '0')}</span> / {String(SCENES.length).padStart(2, '0')}
      </div>

      {/* Text */}
      <div className="fixed bottom-[85px] left-0 right-0 z-15 pointer-events-none px-11" style={{ position: 'fixed' }}>
        <div style={{ position: 'absolute', bottom: '-8px', left: 0, right: 0, height: '200px', background: 'linear-gradient(to top,rgba(6,11,20,.93) 0%,rgba(6,11,20,.5) 55%,transparent 100%)', zIndex: -1, pointerEvents: 'none' }} />
        {SCENES.map((s, i) => (
          <div key={i} className={`wt3d-scene ${i === curScene ? 'on' : ''}`} style={{ maxWidth: '500px', opacity: i === curScene ? 1 : 0, transform: i === curScene ? 'translateY(0)' : 'translateY(18px)', transition: 'opacity 0.6s,transform 0.6s', display: i === curScene ? 'block' : 'none' }}>
            {s.tag && <div style={{ display: 'inline-block', padding: '2px 11px', border: `1px solid #22d3a8`, color: '#22d3a8', fontFamily: 'Rajdhani,sans-serif', fontWeight: 600, fontSize: '0.7rem', borderRadius: '3px', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{s.tag}</div>}
            <h1 style={{ fontFamily: 'Rajdhani,sans-serif', fontWeight: 700, fontSize: '2.4rem', lineHeight: 1.06, color: '#e4eaf0', marginBottom: '0.5rem' }}>{s.title}</h1>
            {s.desc && <p style={{ fontSize: '1.02rem', lineHeight: 1.65, color: '#5e7080', marginBottom: '0.25rem' }}>{s.desc}</p>}
            {s.desc1 && <p style={{ fontSize: '1.02rem', lineHeight: 1.65, color: '#5e7080', marginBottom: '0.25rem' }}>{s.hl && <span style={{ color: '#e4eaf0', fontWeight: 600 }}>{s.hl}</span>}{s.text}{s.ac && <span style={{ color: accent, fontWeight: 600 }}>{s.ac}</span>}{s.text2}</p>}
            {s.desc2 && <p style={{ fontSize: '1.02rem', lineHeight: 1.65, color: '#5e7080', marginBottom: '0.25rem' }}>{s.desc2}</p>}
            {s.bullets && <ul style={{ listStyle: 'none', padding: 0 }}>
              {s.bullets.map((b, j) => (
                <li key={j} style={{ position: 'relative', paddingLeft: '18px', marginBottom: '0.4rem', fontSize: '0.98rem', color: '#5e7080', lineHeight: 1.55 }}>
                  <span style={{ position: 'absolute', left: 0, top: '7px', width: '5px', height: '5px', borderRadius: '2px', background: accent, transform: 'rotate(45deg)', display: 'inline-block' }} />
                  {b.pre && <span style={{ color: '#e4eaf0', fontWeight: 600 }}>{b.pre}</span>}
                  {b.hl && <span style={{ color: '#e4eaf0', fontWeight: 600 }}>{b.hl}</span>}
                  {b.text}{b.ac && <span style={{ color: accent, fontWeight: 600 }}>{b.ac}</span>}{b.text2}
                  {b.ac2 && <span style={{ color: '#22d3a8', fontWeight: 600 }}>{b.ac2}</span>}{b.text2}
                </li>
              ))}
            </ul>}
          </div>
        ))}
      </div>

      {/* Energy Diagram */}
      <div className="wt3d-ed fixed bottom-[85px] left-1/2 -translate-x-1/2 flex items-center gap-0 z-18 pointer-events-none flex-nowrap" style={{ opacity: 0, transition: 'opacity 0.5s' }}>
        {ENERGY_STEPS.map((step, i) => (
          <div key={i} className="flex items-center">
            <div className="wt3d-eds flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg" style={{ background: 'rgba(12,20,32,0.9)', border: '1px solid #182838', minWidth: '72px', backdropFilter: 'blur(6px)' }}>
              <i className={`fas ${step.icon}`} style={{ fontSize: '1.05rem', color: '#5e7080' }} />
              <span style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.62rem', fontWeight: 600, color: '#5e7080', textAlign: 'center', lineHeight: 1.15, whiteSpace: 'nowrap' }}>{step.label}<br /><small style={{ color: '#5e7080', fontWeight: 400, fontSize: '0.58rem' }}>{step.sub}</small></span>
            </div>
            {i < ENERGY_STEPS.length - 1 && (
              <div className="relative overflow-hidden flex-shrink-0" style={{ width: '22px', height: '2px', background: '#182838' }}>
                <div style={{ position: 'absolute', width: '5px', height: '5px', borderRadius: '50%', background: accent, top: '-1.5px', animation: 'wt3dDot 1.4s linear infinite' }} />
              </div>
            )}
          </div>
        ))}
        <style>{`@keyframes wt3dDot{0%{left:-5px}100%{left:22px}}`}</style>
      </div>

      {/* Speed Gauge */}
      <div className="wt3d-sg fixed top-[75px] right-7 z-20 pointer-events-none" style={{ background: 'rgba(12,20,32,0.9)', border: '1px solid #182838', borderRadius: '8px', padding: '14px 18px', opacity: 0, transition: 'opacity 0.5s', minWidth: '190px', backdropFilter: 'blur(6px)' }}>
        <div className="wt3d-sgv" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '1.9rem', fontWeight: 700, color: '#22d3a8', textAlign: 'center' }}>{windSpeed} km/h</div>
        <div style={{ height: '5px', background: '#182838', borderRadius: '3px', margin: '7px 0 5px', overflow: 'hidden' }}>
          <div className="wt3d-sgf" style={{ height: '100%', borderRadius: '3px', transition: 'width 0.1s,background 0.3s', width: '0%', background: '#22d3a8' }} />
        </div>
        <div className="flex justify-between" style={{ fontSize: '0.58rem', color: '#5e7080', fontFamily: 'Rajdhani,sans-serif' }}>
          <span>0</span><span style={{ color: accent, fontWeight: 600 }}>10 Start</span><span style={{ color: accent, fontWeight: 600 }}>90 Stop</span><span>120</span>
        </div>
      </div>

      {/* Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-50" style={{ background: 'linear-gradient(transparent,rgba(6,11,20,0.97) 55%)', padding: '28px 20px 11px' }}>
        <div className="w-full h-[3px] rounded-sm cursor-pointer mb-2 transition-all hover:h-[5px]" style={{ background: '#182838' }} onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
          const targetT = pct * TOTAL
          const targetScene = Math.min(SCENES.length - 1, Math.floor(targetT / SCENE_DUR))
          goToScene(targetScene); timeRef.current = targetT - targetScene * SCENE_DUR
        }}>
          <div className="wt3d-pfill h-full rounded-sm" style={{ width: `${((curScene * SCENE_DUR + Math.min(time, SCENE_DUR)) / TOTAL) * 100}%`, background: accent, boxShadow: `0 0 8px ${accent}59`, transition: 'width 0.08s linear' }} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setPlaying(!playing)} className="w-[30px] h-[30px] rounded-full flex items-center justify-center transition-all" style={{ background: 'none', border: 'none', color: '#e4eaf0', fontSize: '0.95rem', cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.background = accent + '1f'; e.currentTarget.style.color = accent }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#e4eaf0' }}>
              {playing ? '⏸' : '▶'}
            </button>
            <span className="wt3d-time" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '0.78rem', color: '#5e7080', fontWeight: 500, minWidth: '80px' }}>{fmtTime()}</span>
          </div>
          <div className="flex gap-1 items-center">
            {SCENES.map((_, i) => (
              <div key={i} onClick={() => goToScene(i)} className="cursor-pointer transition-all" style={{ width: '5px', height: '5px', borderRadius: '50%', background: i === curScene ? accent : '#182838', boxShadow: i === curScene ? `0 0 7px ${accent}80` : 'none', transform: i === curScene ? 'scale(1.35)' : 'scale(1)' }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}