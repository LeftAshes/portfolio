import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import styles from './Game.module.css'

const COLORS = [0x5794a8, 0xd5a84e, 0xc56d5b, 0x789d78, 0x917caf, 0xd58b57]
const TOTAL = 78
const BOARD_W = 10
const BOARD_H = 12

function createBlock(target = false, index = 0) {
  const root = new THREE.Group()
  const shape = target
    ? [[-1.5, 0], [-.5, 0], [.5, 0], [1.5, 0]]
    : index % 3 === 0
      ? [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]
      : index % 3 === 1
        ? [[-1, -.5], [0, -.5], [1, -.5], [0, .5]]
        : [[-1, 0], [0, 0], [1, 0], [1, 1]]
  const base = new THREE.MeshPhysicalMaterial({ color: target ? 0xffefb0 : COLORS[index % COLORS.length], roughness: .12, metalness: .08, transmission: .32, transparent: true, opacity: .88, thickness: .7, ior: 1.38, clearcoat: 1, clearcoatRoughness: .05, emissive: target ? 0x6f5b20 : COLORS[index % COLORS.length], emissiveIntensity: .16 })
  shape.forEach(([x, y], part) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(.72, .72, .72), base.clone())
    mesh.position.set(x * .76, y * .76, 0)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.userData.parentBlock = root
    mesh.userData.part = part
    root.add(mesh)
  })
  root.userData = { target, removed: false }
  return root
}

function makeWorld(mount, onUpdate) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#17212b')
  scene.fog = new THREE.Fog('#17212b', 25, 52)
  const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, .1, 120)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7))
  renderer.setSize(mount.clientWidth, mount.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  mount.appendChild(renderer.domElement)

  scene.add(new THREE.HemisphereLight(0xe2efff, 0x28323b, 2.1))
  const key = new THREE.DirectionalLight(0xffedcf, 3.2)
  key.position.set(-7, 15, 9); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key)
  const fill = new THREE.PointLight(0x79b7d0, 38, 28)
  fill.position.set(8, 7, -7); scene.add(fill)

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#202d38', roughness: .88 }))
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.5; floor.receiveShadow = true; scene.add(floor)
  const grid = new THREE.GridHelper(40, 40, 0x526675, 0x354550)
  grid.position.y = -2.48; scene.add(grid)

  const pile = new THREE.Group(); scene.add(pile)
  const blocks = []
  const targetIndex = 47
  for (let i = 0; i < TOTAL; i += 1) {
    const block = createBlock(i === targetIndex, i)
    const layer = Math.floor(i / 13)
    const ring = i % 13
    const angle = (ring / 13) * Math.PI * 2 + (layer % 2) * .24
    const radius = 1.45 + (ring % 3) * .27
    block.position.set(Math.cos(angle) * radius, layer * .72 - 1.65, Math.sin(angle) * radius)
    block.rotation.set((Math.random() - .5) * .22, angle + Math.PI / 2, (Math.random() - .5) * .16)
    pile.add(block); blocks.push(block)
  }

  let yaw = .58
  let pitch = .28
  let distance = 18
  const focus = new THREE.Vector3(0, 2, 0)
  const placeCamera = () => {
    const horizontal = Math.cos(pitch) * distance
    camera.position.set(Math.sin(yaw) * horizontal, focus.y + Math.sin(pitch) * distance, Math.cos(yaw) * horizontal)
    camera.lookAt(focus)
  }
  placeCamera()

  let dragging = false
  let moved = false
  let lastX = 0
  let lastY = 0
  const pointer = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()
  let selected = null
  let carried = null
  const clearSelected = () => {
    if (!selected || selected.userData.removed) return
    selected.children.forEach((mesh) => { mesh.material.emissive.setHex(0x000000) })
    selected = null
  }
  const down = (event) => { dragging = true; moved = false; lastX = event.clientX; lastY = event.clientY; renderer.domElement.setPointerCapture(event.pointerId) }
  const move = (event) => {
    if (!dragging) return
    const dx = event.clientX - lastX; const dy = event.clientY - lastY
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true
    yaw -= dx * .008; pitch = THREE.MathUtils.clamp(pitch + dy * .006, -.1, .9)
    lastX = event.clientX; lastY = event.clientY; placeCamera()
  }
  const up = (event) => {
    dragging = false
    if (moved) return
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
    if (carried) { onUpdate({ type: 'return', block: carried }); carried = null; return }
    const hit = raycaster.intersectObjects(blocks.filter((block) => !block.userData.removed).flatMap((block) => block.children), false)[0]
    clearSelected()
    if (!hit) { onUpdate({ type: 'miss' }); return }
    const block = hit.object.userData.parentBlock
    selected = block
    selected.children.forEach((mesh) => { mesh.material.emissive.setHex(0x18242b) })
    onUpdate({ type: 'select' })
  }
  const wheel = (event) => { distance = THREE.MathUtils.clamp(distance + event.deltaY * .012, 9, 31); placeCamera() }
  renderer.domElement.addEventListener('pointerdown', down)
  renderer.domElement.addEventListener('pointermove', move)
  renderer.domElement.addEventListener('pointerup', up)
  renderer.domElement.addEventListener('pointercancel', () => { dragging = false })
  renderer.domElement.addEventListener('wheel', wheel, { passive: true })
  renderer.domElement.addEventListener('contextmenu', (event) => event.preventDefault())

  let frame = 0
  const falling = []
  const animate = () => {
    frame = requestAnimationFrame(animate)
    const dt = .016
    falling.forEach((block) => {
      block.userData.velocity.y -= 9.8 * dt
      block.position.addScaledVector(block.userData.velocity, dt)
      block.rotation.x += dt * 1.2
      block.rotation.z += dt * .7
      if (block.position.y < -3.8) block.visible = false
    })
    renderer.render(scene, camera)
  }
  animate()
  const resize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight) }
  window.addEventListener('resize', resize)

  return {
    takeSelected() {
      if (!selected || selected.userData.removed) return null
      const chosen = selected
      chosen.userData.removed = true
      chosen.userData.velocity = new THREE.Vector3((Math.random() - .5) * 1.5, 2.2, (Math.random() - .5) * 1.5)
      falling.push(chosen)
      selected = null
      carried = { target: chosen.userData.target, shape: chosen.userData.target ? [[0, 0], [1, 0], [2, 0], [3, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]], visual: chosen }
      return carried
    },
    placeCarried() {
      if (!carried) return null
      const result = { target: carried.target, shape: carried.shape }
      const idx = falling.indexOf(carried.visual)
      if (idx >= 0) falling.splice(idx, 1)
      pile.remove(carried.visual)
      carried = null
      return result
    },
    destroy() {
      cancelAnimationFrame(frame); window.removeEventListener('resize', resize)
      renderer.domElement.removeEventListener('pointerdown', down); renderer.domElement.removeEventListener('pointermove', move)
      renderer.domElement.removeEventListener('pointerup', up); renderer.domElement.removeEventListener('wheel', wheel)
      scene.traverse((object) => { object.geometry?.dispose(); if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose()); else object.material?.dispose() })
      renderer.dispose(); mount.replaceChildren()
    },
  }
}

export default function Game() {
  const mountRef = useRef(null)
  const worldRef = useRef(null)
  const [round, setRound] = useState(0)
  const [removed, setRemoved] = useState(0)
  const [time, setTime] = useState(0)
  const [phase, setPhase] = useState('ready')
  const [message, setMessage] = useState('블록 더미 안에 숨은 I자 블록을 찾아보세요.')
  const [board, setBoard] = useState(() => Array.from({ length: BOARD_H }, () => Array(BOARD_W).fill(null)))
  const [held, setHeld] = useState(null)
  const [cleared, setCleared] = useState(0)

  const startGame = useCallback(() => {
    setRound((n) => n + 1); setRemoved(0); setCleared(0); setBoard(Array.from({ length: BOARD_H }, () => Array(BOARD_W).fill(null))); setHeld(null); setTime(0); setPhase('playing')
    setMessage('블록을 선택하고 치우면서 I자 블록을 찾으세요.')
  }, [])

  useEffect(() => {
    if (phase !== 'playing') return undefined
    const timer = window.setInterval(() => setTime((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [phase, round])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined
    worldRef.current = makeWorld(mount, ({ type }) => {
      if (type === 'found') setMessage('I자 블록을 찾았어요. 보드에 놓아 줄을 완성해보세요!')
      if (type === 'select') setMessage('블록을 골랐어요. 아래 버튼으로 더미에서 치우세요.')
      if (type === 'miss') setMessage('블록을 눌러 선택해보세요. 드래그하면 더미를 둘러볼 수 있어요.')
    })
    return () => { worldRef.current?.destroy(); worldRef.current = null }
  }, [round])

  const takeBlock = () => {
    if (phase !== 'playing') return
    const block = worldRef.current?.takeSelected()
    if (!block) return
    setHeld(block)
    setRemoved((n) => n + 1)
    setMessage(block.target ? '찾았다! I자 조각을 보드로 가져가 줄을 완성하세요.' : '조각을 집었어요. 보드로 드래그해 배치하세요.')
  }
  const commitPiece = (col, row) => {
    if (!held || phase !== 'playing') return
    const next = board.map((line) => [...line])
    const cells = held.shape.map(([x, y]) => [col + x, row + y])
    if (cells.some(([x, y]) => x < 0 || x >= BOARD_W || y < 0 || y >= BOARD_H || next[y][x])) { setMessage('그 칸은 차 있어요. 보드의 빈 공간에 놓아보세요.'); return }
    cells.forEach(([x, y]) => { next[y][x] = held.target ? 'target' : 'piece' })
    let rows = 0
    for (let y = BOARD_H - 1; y >= 0; y -= 1) if (next[y].every(Boolean)) { next.splice(y, 1); next.unshift(Array(BOARD_W).fill(null)); rows += 1; y += 1 }
    worldRef.current?.placeCarried()
    setBoard(next); setHeld(null); setCleared((n) => n + rows)
    if (held.target && rows) { setPhase('won'); setMessage(`찾았다! 줄 ${rows}개를 지웠어요. ${formattedTime} 걸렸어요.`) }
    else setMessage(rows ? `${rows}줄을 지웠어요. 남은 블록을 찾아보세요.` : held.target ? 'I자 조각을 놓았어요. 다른 칸도 채워 줄을 완성하세요.' : '놓았어요. 가로줄이 꽉 차면 블록이 사라집니다.')
  }
  const formattedTime = `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`

  const handleBoardPointerUp = (event) => {
    if (!held || phase !== 'playing') return
    const rect = event.currentTarget.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return
    const col = Math.floor(((event.clientX - rect.left) / rect.width) * BOARD_W)
    const row = Math.floor(((event.clientY - rect.top) / rect.height) * BOARD_H)
    commitPiece(Math.max(0, Math.min(BOARD_W - 4, col - 1)), Math.max(0, Math.min(BOARD_H - 2, row)))
  }
  const handleDrop = (event) => { event.preventDefault(); const rect = event.currentTarget.getBoundingClientRect(); const col = Math.floor((event.clientX - rect.left) / rect.width * BOARD_W); const row = Math.floor((event.clientY - rect.top) / rect.height * BOARD_H); commitPiece(Math.max(0, Math.min(BOARD_W - 4, col - 1)), Math.max(0, Math.min(BOARD_H - 2, row))) }
  return (
    <section className={styles.page}>
      <header className={styles.heading}>
        <div className={styles.titleGroup}><p className={styles.eyebrow}>PORTFOLIO PLAYGROUND / 3D SEARCH</p><div className={styles.gameLogo} aria-label="Lㅗㄹ 가져가"><span className={styles.logoLetters}><span className={styles.lGlyph} aria-label="L"><i /><i /><i /></span><span className={styles.oGlyph} aria-label="ㅗ"><i /><i /><i /></span><span className={styles.rieulGlyph} aria-label="ㄹ"><i /><i /><i /><i /></span><span className={styles.blockGlyph} aria-label="네모 블록"><i /><i /><i /><i /></span></span><h1>가져가</h1></div><p>{message}</p></div>
        <button className={styles.action} onClick={startGame}>{phase === 'ready' ? '게임 시작' : '다시 시작'}</button>
      </header>
      <div className={styles.stats} aria-label="게임 현황">
        <div><span>걸린 시간</span><strong>{formattedTime}</strong></div>
        <div><span>치운 블록</span><strong>{removed}</strong></div>
        <div><span>지운 줄</span><strong>{cleared}</strong></div>
        <div><span>목표</span><strong>I자 블록 1개</strong></div>
      </div>
      <div className={styles.playArea}>
        <section className={styles.pilePanel}><div className={styles.panelTitle}><span>블록 더미</span><small>조각을 골라 보드로 드래그</small></div><div className={styles.gameFrame}><div ref={mountRef} className={styles.canvas} />{phase !== 'playing' && <div className={styles.overlay}><span>{phase === 'won' ? '발견 완료' : phase === 'timeup' ? '시간 종료' : '준비되면 시작하세요'}</span></div>}</div><button className={styles.secondary} disabled={phase !== 'playing'} onClick={takeBlock}>선택한 조각 집기</button></section>
        <section className={styles.boardPanel}><div className={styles.panelTitle}><span>테트리스 보드</span><small>{held ? '조각을 보드 안에 드롭' : '더미에서 조각을 꺼내세요'}</small></div><div className={styles.board} onPointerUp={handleBoardPointerUp} onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
          {board.flatMap((line, y) => line.map((cell, x) => <div key={`${x}-${y}`} className={`${styles.cell} ${cell === 'piece' ? styles.filled : ''} ${cell === 'target' ? styles.targetCell : ''}`} />))}
          {held && <div className={`${styles.heldPiece} ${held.target ? styles.heldTarget : ''}`} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', 'piece')} aria-label="보드로 드래그할 조각"><span /><span /><span /><span /></div>}
        </div><p className={styles.boardHint}>{held ? '조각을 놓을 칸 근처로 드래그하세요.' : '가로 한 줄을 채우면 블록이 제거됩니다.'}</p></section>
      </div>
      <footer className={styles.controls}>
        <p><strong>조작</strong> 더미 드래그: 회전 · 휠: 확대/축소 · 클릭: 조각 선택 후 꺼내기 · 보드: 조각 드롭</p>
      </footer>
    </section>
  )
}
