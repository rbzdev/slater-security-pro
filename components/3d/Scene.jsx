'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stage } from '@react-three/drei'
import { Suspense, useRef } from 'react'
import { Model } from './Model' // Ton code généré
import * as THREE from 'three'

function ScrollAnimator({ children }) {
  const group = useRef()

  useFrame((state, delta) => {
    if (!group.current) return
    
    // Capture de la position de scroll (ex: max 800px pour la Hero section)
    const scrollY = window.scrollY
    const progress = Math.min(scrollY / 800, 1) // Clamp entre 0 et 1

    // Calcul des cibles d'animation
    const targetScale = 1 + progress * 0.6 // Zoom In de 1 à 1.6
    const targetRotationY = progress * Math.PI // Rotation sur lui-même (180 degrés)
    const targetRotationX = progress * 0.3 // Légère inclinaison avant

    // Utilisation de THREE.MathUtils.damp pour éviter le dépassement et les stutters (GC glitches) dus au new Vector3 chaque frame
    group.current.scale.x = THREE.MathUtils.damp(group.current.scale.x, targetScale, 4, delta)
    group.current.scale.y = THREE.MathUtils.damp(group.current.scale.y, targetScale, 4, delta)
    group.current.scale.z = THREE.MathUtils.damp(group.current.scale.z, targetScale, 4, delta)
    
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetRotationY, 4, delta)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetRotationX, 4, delta)
  })

  return (
    <group ref={group}>
      {children}
    </group>
  )
}

export default function Scene() {
  return (
    <Canvas shadows camera={{ position: [0, 0, 5], fov: 35 }}>
      <Suspense fallback={null}>
        {/* Le ScrollAnimator englobe désormais le Stage ! 
            Ainsi, le Stage centre parfaitement le modèle sur l'origine 0,0,0 une seule fois, 
            et la rotation/scale du ScrollAnimator s'effectue sans aucun "wobble" (glitch de recentrage) */}
        <ScrollAnimator>
          <Stage intensity={0.5} environment="city" adjustCamera={1.5}>
            <Model />
          </Stage>
        </ScrollAnimator>
      </Suspense>
      <OrbitControls makeDefault />
    </Canvas>
  )
}