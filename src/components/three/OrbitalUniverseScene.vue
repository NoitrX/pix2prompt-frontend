<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useLoop } from '@tresjs/core'
import * as THREE from 'three'
import gsap from 'gsap'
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
    return {
      category,
      index,
      angle,
      position: [x, y, z] as [number, number, number],
      rotationY: -angle + Math.PI / 2,
    }
  })
})

// Starfield particle geometry created once and explicitly disposed on unmount (SRS 3.2)
const starCount = 420
const starPositions = new Float32Array(starCount * 3)
for (let i = 0; i < starCount; i++) {
  const r = 11 + (i % 17) * 0.95
  const theta = i * 2.39996
  const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount)
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
  starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.6
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
}
const starGeometry = new THREE.BufferGeometry()
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))

const starMaterial = new THREE.PointsMaterial({
  size: 0.085,
  color: props.theme === 'dark' ? '#B8B0A2' : '#7A7062',
  transparent: true,
  opacity: 0.72,
})
const starPoints = new THREE.Points(starGeometry, starMaterial)

watch(
  () => props.theme,
  (mode) => {
    starMaterial.color.set(mode === 'dark' ? '#B8B0A2' : '#7A7062')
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
      orbitGroupRef.value.rotation.y += delta * 0.085
    }
    if (coreMeshRef.value) {
      coreMeshRef.value.rotation.x = elapsed * 0.22
      coreMeshRef.value.rotation.y = elapsed * 0.31
    }
    if (cameraRef.value) {
      const targetX = pointerX.value * 0.85
      const targetY = 3.1 - pointerY.value * 0.55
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
    ease: 'power3.inOut',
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

const accentHex = computed(() => (props.theme === 'dark' ? '#F0A429' : '#8F5100'))
const ringIdleHex = computed(() => (props.theme === 'dark' ? '#786E60' : '#7A7062'))
const coreBodyHex = computed(() => (props.theme === 'dark' ? '#211E19' : '#DFD7C8'))
</script>

<template>
  <TresPerspectiveCamera ref="cameraRef" :position="[0, 3.1, 13.4]" :fov="44" :near="0.1" :far="80" />

  <TresAmbientLight :intensity="props.theme === 'dark' ? 0.95 : 1.35" />
  <TresDirectionalLight :position="[8, 12, 9]" :intensity="props.theme === 'dark' ? 1.55 : 1.3" />
  <TresPointLight :position="[0, 0, 0]" :color="accentHex" :intensity="2.1" :distance="18" />

  <primitive :object="starPoints" />

  <!-- Central Observatory Astrolabe Core -->
  <TresGroup :position="[0, 0, 0]">
    <TresMesh ref="coreMeshRef">
      <TresIcosahedronGeometry :args="[1.05, 1]" />
      <TresMeshStandardMaterial
        :color="coreBodyHex"
        :emissive="accentHex"
        :emissive-intensity="0.18"
        :wireframe="true"
      />
    </TresMesh>
    <TresMesh :rotation="[Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[6.16, 6.22, 96]" />
      <TresMeshBasicMaterial :color="ringIdleHex" :side="THREE.DoubleSide" :transparent="true" :opacity="0.4" />
    </TresMesh>
  </TresGroup>

  <!-- Dynamic Category Orbital Portals (BR-CAT-02, BR-CAT-03) -->
  <TresGroup ref="orbitGroupRef">
    <TresGroup
      v-for="node in portalNodes"
      :key="node.category.id"
      :position="node.position"
      :rotation="[0, node.rotationY, 0]"
      :scale="props.activeSlug === node.category.slug ? [1.22, 1.22, 1.22] : [1, 1, 1]"
      @pointer-enter="emit('hover-portal', node.category)"
      @click="flyToPortal(node.category)"
    >
      <!-- Outer Portal Aperture Ring -->
      <TresMesh>
        <TresTorusGeometry :args="[0.92, 0.055, 20, 56]" />
        <TresMeshStandardMaterial
          :color="props.activeSlug === node.category.slug ? accentHex : ringIdleHex"
          :emissive="props.activeSlug === node.category.slug ? accentHex : '#000000'"
          :emissive-intensity="props.activeSlug === node.category.slug ? 0.65 : 0"
          :metalness="0.45"
          :roughness="0.35"
        />
      </TresMesh>

      <!-- Inner Artifact Glyph by Category Geometry -->
      <TresMesh>
        <TresOctahedronGeometry v-if="node.category.portal_geometry === 'octahedron'" :args="[0.44, 0]" />
        <TresDodecahedronGeometry v-else-if="node.category.portal_geometry === 'dodecahedron'" :args="[0.42, 0]" />
        <TresTorusKnotGeometry v-else-if="node.category.portal_geometry === 'torusKnot'" :args="[0.28, 0.08, 64, 12]" />
        <TresCylinderGeometry v-else-if="node.category.portal_geometry === 'cylinder'" :args="[0.3, 0.3, 0.56, 20]" />
        <TresIcosahedronGeometry v-else-if="node.category.portal_geometry === 'icosahedron'" :args="[0.43, 0]" />
        <TresTorusGeometry v-else :args="[0.36, 0.12, 16, 36]" />
        <TresMeshStandardMaterial
          :color="props.activeSlug === node.category.slug ? accentHex : coreBodyHex"
          :metalness="0.3"
          :roughness="0.4"
        />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
