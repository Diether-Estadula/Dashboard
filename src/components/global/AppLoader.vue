<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const isVisible = ref(true)
const isWaitingForLoad = ref(true)
const loaderBrand = ref<HTMLElement | null>(null)
const loaderMark = ref<HTMLElement | null>(null)
const loaderName = ref<HTMLElement | null>(null)
let loadTimer: number | undefined
let loadListener: (() => void) | null = null
let animationStarted = false
let mountedAt = 0

const animateLogoToNavigation = async () => {
  const isMobile = window.matchMedia('(max-width: 767.98px)').matches
  const target = document.querySelector<HTMLElement>(
    isMobile ? '.mobile-menu-button' : '.sidebar .brand-lockup',
  )
  const movingLogo = isMobile ? loaderMark.value : loaderBrand.value

  if (!target || !movingLogo) {
    isVisible.value = false
    return
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    isVisible.value = false
    return
  }

  const sourceRect = movingLogo.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()
  const targetMarkRect = isMobile
    ? null
    : target.querySelector<HTMLElement>('.brand-mark')?.getBoundingClientRect()
  const targetNameRect = isMobile
    ? null
    : target.querySelector<HTMLElement>('.brand-name')?.getBoundingClientRect()
  const destinationRect = targetMarkRect && targetNameRect
    ? {
        left: targetMarkRect.left,
        top: Math.min(targetMarkRect.top, targetNameRect.top),
        right: targetNameRect.right,
        bottom: Math.max(targetMarkRect.bottom, targetNameRect.bottom),
        width: targetNameRect.right - targetMarkRect.left,
        height:
          Math.max(targetMarkRect.bottom, targetNameRect.bottom) -
          Math.min(targetMarkRect.top, targetNameRect.top),
      }
    : targetRect
  movingLogo.style.position = 'fixed'
  movingLogo.style.left = `${sourceRect.left}px`
  movingLogo.style.top = `${sourceRect.top}px`
  movingLogo.style.transform = 'none'
  movingLogo.style.transformOrigin = 'top left'

  const translateX = destinationRect.left - sourceRect.left
  const translateY = destinationRect.top - sourceRect.top
  const scaleX = destinationRect.width / sourceRect.width
  const scaleY = destinationRect.height / sourceRect.height
  const scaleAt = (targetScale: number, progress: number) => 1 + (targetScale - 1) * progress
  const logoDuration = 900
  const logoAnimation = movingLogo.animate(
    [
      { transform: 'translate(0, 0) scale(1, 1) skewX(0deg) rotate(0deg)' },
      {
        transform: `translate(${translateX * 0.18}px, ${translateY * 0.18}px) scale(${scaleAt(scaleX, 0.18)}, ${scaleAt(scaleY, 0.18)}) skewX(-4deg) rotate(-2deg)`,
        offset: 0.2,
      },
      {
        transform: `translate(${translateX * 0.72}px, ${translateY * 0.72}px) scale(${scaleAt(scaleX, 0.72)}, ${scaleAt(scaleY, 0.72)}) skewX(2deg) rotate(1deg)`,
        offset: 0.72,
      },
      {
        transform: `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY}) skewX(0deg) rotate(0deg)`,
      },
    ],
    { duration: logoDuration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
  )

  if (isMobile && loaderName.value) {
    loaderName.value.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: logoDuration * 0.7, easing: 'ease-out', fill: 'forwards' },
    )
  }

  await logoAnimation.finished
  isVisible.value = false
}

const startWhenReady = () => {
  if (animationStarted) return

  animationStarted = true
  isWaitingForLoad.value = false
  const remainingDisplayTime = Math.max(0, 400 - (performance.now() - mountedAt))
  loadTimer = window.setTimeout(() => {
    void animateLogoToNavigation()
  }, remainingDisplayTime)
}

onMounted(() => {
  mountedAt = performance.now()
  if (document.readyState === 'complete') {
    startWhenReady()
    return
  }

  loadListener = startWhenReady
  window.addEventListener('load', loadListener, { once: true })
})

onBeforeUnmount(() => {
  if (loadListener) {
    window.removeEventListener('load', loadListener)
  }
  if (loadTimer !== undefined) {
    window.clearTimeout(loadTimer)
  }
})
</script>

<template>
  <div v-if="isVisible" class="app-loader" role="status" aria-label="Loading Northstar">
    <span class="visually-hidden">Loading Northstar dashboard...</span>
    <span class="app-loader-background" aria-hidden="true"></span>
    <div ref="loaderBrand" class="app-loader-brand" aria-hidden="true">
      <span ref="loaderMark" class="app-loader-mark">
        <i class="bi bi-stars" :class="{ 'app-loader-star-loading': isWaitingForLoad }"></i>
      </span>
      <span ref="loaderName" class="app-loader-name">northstar<span>.</span></span>
    </div>
  </div>
</template>

<style scoped src="./styles/app-loader.css"></style>
