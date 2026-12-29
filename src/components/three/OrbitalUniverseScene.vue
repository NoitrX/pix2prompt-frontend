<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useLoop } from '@tresjs/core'
import * as THREE from 'three'
import gsap from 'gsap'
import { POP_SWATCHES } from '@/lib/utils'
import type { Category } from '@/types/domain'

const props = defineProps<{
  categories: Category[]
  activeSlug: string | null
  paused: boolean
  theme: 'dark' | 'light'
  reducedMotion: boolean
}>()

const emit = defineEmits<{
  'hover-portal': [category: Category | null]
  'enter-portal': [category: Category]
}>()

const cameraRef = shallowRef<THREE.PerspectiveCamera | null>(null)
const orbitGroupRef = shallowRef<THREE.Group | null>(null)
const coreMeshRef = shallowRef<THREE.Mesh | null>(null)

const pointerX = ref(0)
const pointerY = ref(0)
const isTransitioning = ref(false)
let activeTween: gsap.core.Timeline | null = null

const orbitRadius = 6.2

const portalNodes = computed(() => {
  const total = Math.max(props.categories.length, 1)
  return props.categories.map((category, index) => {
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(angle) * orbitRadius
    const z = Math.sin(angle) * orbitRadius
    const y = Math.sin(index * 1.35) * 0.55
    const popHex = POP_SWATCHES[index % POP_SWATCHES.length].hex
    return {
      category,
      index,
      angle,
      popHex,
      position: [x, y, z] as [number, number, number],
      rotationY: -angle + Math.PI / 2,
    }
  })
})

// Confetti-dot particle field disposed explicitly on unmount (SRS 3.2)
const starCount = 340
const starPositions = new Float32Array(starCount * 3)
for (let i = 0; i < starCount; i++) {
  const r = 11 + (i % 15) * 0.95
  const theta = i * 2.39996
  const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount)
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
  starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.6
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
}
const starGeometry = new THREE.BufferGeometry()
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))

const starMaterial = new THREE.PointsMaterial({
  size: 0.14,
  color: props.theme === 'dark' ? '#FACC15' : '#0F172A',
  transparent: true,
  opacity: 0.65,
})
const starPoints = new THREE.Points(starGeometry, starMaterial)

watch(
  () => props.theme,
  (mode) => {
    starMaterial.color.set(mode === 'dark' ? '#FACC15' : '#0F172A')
    starMaterial.needsUpdate = true
  },
)

function onPointerMove(e: PointerEvent) {
  if (props.reducedMotion || props.paused || isTransitioning.value) return
  const w = window.innerWidth || 1
  const h = window.innerHeight || 1
  pointerX.value = (e.clientX / w - 0.5) * 2
  pointerY.value = (e.clientY / h - 0.5) * 2
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', onPointerMove, { passive: true })
}

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta, elapsed }) => {
  if (!props.paused && !props.reducedMotion && !isTransitioning.value) {
    if (orbitGroupRef.value) {
      orbitGroupRef.value.rotation.y += delta * 0.1
    }
    if (coreMeshRef.value) {
      coreMeshRef.value.rotation.x = elapsed * 0.28
      coreMeshRef.value.rotation.y = elapsed * 0.36
    }
    if (cameraRef.value) {
      const targetX = pointerX.value * 0.85
      const targetY = 3.2 - pointerY.value * 0.55
      cameraRef.value.position.x += (targetX - cameraRef.value.position.x) * 0.05
      cameraRef.value.position.y += (targetY - cameraRef.value.position.y) * 0.05
      cameraRef.value.lookAt(0, 0, 0)
    }
  }
})

function flyToPortal(category: Category) {
  if (isTransitioning.value) return
  const node = portalNodes.value.find((p) => p.category.slug === category.slug)
  if (!node || !cameraRef.value || !orbitGroupRef.value || props.reducedMotion) {
    emit('enter-portal', category)
    return
  }

  isTransitioning.value = true
  const worldVec = new THREE.Vector3(...node.position)
  worldVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitGroupRef.value.rotation.y)

  const approachPos = worldVec.clone().multiplyScalar(1.28)
  approachPos.y += 0.45

  activeTween?.kill()
  activeTween = gsap.timeline({
    onComplete: () => {
      isTransitioning.value = false
      emit('enter-portal', category)
    },
  })

  activeTween.to(cameraRef.value.position, {
    x: approachPos.x,
    y: approachPos.y,
    z: approachPos.z,
    duration: 0.78,
    ease: 'back.inOut(1.3)',
    onUpdate: () => {
      cameraRef.value?.lookAt(worldVec.x, worldVec.y, worldVec.z)
    },
  })
}

defineExpose({
  flyToPortal,
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onPointerMove)
  }
  activeTween?.kill()
  starGeometry.dispose()
  starMaterial.dispose()
})

const outlineHex = computed(() => (props.theme === 'dark' ? '#F8FAFC' : '#0F172A'))
</script>

<template>
  <TresPerspectiveCamera ref="cameraRef" :position="[0, 3.2, 13.4]" :fov="44" :near="0.1" :far="80" />

  <TresAmbientLight :intensity="1.5" />
  <TresDirectionalLight :position="[8, 14, 10]" :intensity="1.8" />
  <TresPointLight :position="[0, 2, 0]" color="#FACC15" :intensity="1.9" :distance="20" />

  <primitive :object="starPoints" />

  <!-- Central Pop-Brutalist Toy Core -->
  <TresGroup :position="[0, 0, 0]">
    <TresMesh ref="coreMeshRef">
      <TresDodecahedronGeometry :args="[1.05, 0]" />
      <TresMeshStandardMaterial color="#FACC15" :roughness="0.3" :metalness="0.05" />
    </TresMesh>
    <TresMesh>
      <TresDodecahedronGeometry :args="[1.14, 0]" />
      <TresMeshBasicMaterial :color="outlineHex" :wireframe="true" />
    </TresMesh>
    <TresMesh :rotation="[Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[6.13, 6.24, 96]" />
      <TresMeshBasicMaterial :color="outlineHex" :side="THREE.DoubleSide" />
    </TresMesh>
  </TresGroup>

  <!-- Dynamic Pop-Colored 3D Category Portals -->
  <TresGroup ref="orbitGroupRef">
    <TresGroup
      v-for="node in portalNodes"
      :key="node.category.id"
      :position="node.position"
      :rotation="[0, node.rotationY, 0]"
      :scale="props.activeSlug === node.category.slug ? [1.26, 1.26, 1.26] : [1, 1, 1]"
      @pointer-enter="emit('hover-portal', node.category)"
      @click="flyToPortal(node.category)"
    >
      <!-- Bold Dark/White Brutalist Outer Outline Ring -->
      <TresMesh>
        <TresTorusGeometry :args="[0.95, 0.1, 20, 56]" />
        <TresMeshBasicMaterial :color="outlineHex" />
      </TresMesh>

      <!-- Vibrant Pop Inner Ring -->
      <TresMesh :position="[0, 0, 0.03]">
        <TresTorusGeometry :args="[0.92, 0.075, 20, 56]" />
        <TresMeshStandardMaterial
          :color="node.popHex"
          :roughness="0.25"
          :metalness="0.05"
        />
      </TresMesh>

      <!-- Inner Pop Toy Artifact -->
      <TresMesh>
        <TresOctahedronGeometry v-if="node.category.portal_geometry === 'octahedron'" :args="[0.46, 0]" />
        <TresDodecahedronGeometry v-else-if="node.category.portal_geometry === 'dodecahedron'" :args="[0.44, 0]" />
        <TresTorusKnotGeometry v-else-if="node.category.portal_geometry === 'torusKnot'" :args="[0.28, 0.09, 64, 12]" />
        <TresCylinderGeometry v-else-if="node.category.portal_geometry === 'cylinder'" :args="[0.32, 0.32, 0.56, 20]" />
        <TresIcosahedronGeometry v-else-if="node.category.portal_geometry === 'icosahedron'" :args="[0.45, 0]" />
        <TresTorusGeometry v-else :args="[0.36, 0.14, 16, 36]" />
        <TresMeshStandardMaterial
          :color="props.activeSlug === node.category.slug ? '#FACC15' : node.popHex"
          :roughness="0.25"
          :metalness="0.05"
        />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
