import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import styles from './Game.module.css'

const COLORS = [0x39a7d8, 0xe7b64a, 0xd96559, 0x6eb36b, 0x9b70c8, 0xe58b45]

function makePiece(isTarget = false) {
  const group = new THREE.Group()
  const shape = isTarget ? [[0, 0], [1, 0], [2, 0], [3, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]]
  const material = new THREE.MeshStandardMaterial({ color: isTarget ? 0xf4f0dc : COLORS[Math.floor(Math.random() * COLORS.length)], roughness: .65 })
  shape.forEach(([x, y]) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(.92, .92, .92), material)
    mesh.position.set(x - 1.5, y - .5, 0)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  })
  group.userData = { isTarget }
  return group
}

export default function Game() {
  const mountRef = useRef(null)
  const [status, setStatus] = useState('블록 더미에서 I자 블록을 찾아보세요.')
  const [removed, setRemoved] = useState(0)

  useEffect(() => {
    const mount = mountRef.current
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x101923)
    scene.fog = new THREE.Fog(0x101923, 18, 34)
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, .1, 100)
    camera.position.set(8, 8, 12)
    camera.lookAt(0, 2, 0)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    mount.appendChild(renderer.domElement)
    scene.add(new THREE.HemisphereLight(0xdceeff, 0x18202b, 2.4))
    const key = new THREE.DirectionalLight(0xffffff, 3)
    key.position.set(5, 12, 8); key.castShadow = true; scene.add(key)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(22, .4, 18), new THREE.MeshStandardMaterial({ color: 0x263543 }))
    floor.position.y = -1.2; floor.receiveShadow = true; scene.add(floor)
    const pile = new THREE.Group(); scene.add(pile)
    const pieces = []
    for (let i = 0; i < 54; i += 1) {
      const target = i === 42
      const piece = makePiece(target)
      piece.position.set((Math.random() - .5) * 9, Math.floor(i / 9) * 1.05, (Math.random() - .5) * 6)
      piece.rotation.set(0, Math.random() * Math.PI, (Math.random() - .5) * .2)
      pile.add(piece); pieces.push(piece)
    }
    const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2()
    const onClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(pieces.flatMap((piece) => piece.children))[0]
      if (!hit) return
      const piece = hit.object.parent
      if (piece.userData.isTarget) setStatus('찾았습니다! I자 블록을 발견했어요.')
      else { piece.visible = false; setRemoved((value) => value + 1); setStatus('블록을 치웠습니다. 더 찾아보세요.') }
    }
    renderer.domElement.addEventListener('pointerdown', onClick)
    let frame
    const animate = () => { frame = requestAnimationFrame(animate); pile.rotation.y += .0008; renderer.render(scene, camera) }
    animate()
    const resize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight) }
    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); renderer.domElement.removeEventListener('pointerdown', onClick); renderer.dispose(); mount.removeChild(renderer.domElement) }
  }, [])

  return <section className={styles.page}><div className={styles.heading}><div><p className={styles.eyebrow}>PORTFOLIO PLAYGROUND</p><h1>Find the I-Piece</h1><p>{status}</p></div><strong>치운 블록 {removed}개</strong></div><div ref={mountRef} className={styles.canvas} /><p className={styles.hint}>마우스로 블록을 클릭해 치워보세요. 화면을 드래그하면 다음 버전에서 카메라 조작을 지원할 예정입니다.</p></section>
}
