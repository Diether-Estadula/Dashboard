<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './Sidebar.vue'
import Topbar from './Topbar.vue'

const props = withDefaults(defineProps<{ pageTitle?: string; activePage?: string }>(), {
  pageTitle: 'Overview',
  activePage: 'Overview',
})

const mobileNavOpen = ref(false)
const sidebarCollapsed = ref(false)
const contentElement = ref<HTMLElement | null>(null)
const showScrollToTop = ref(false)
const route = useRoute()

const updateScrollState = (event: Event) => {
  if (event.currentTarget instanceof HTMLElement) {
    showScrollToTop.value = event.currentTarget.scrollTop > 100
  }
}

const scrollToTop = () => {
  contentElement.value?.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(() => route.fullPath, () => {
  if (contentElement.value) {
    contentElement.value.scrollTop = 0
  }
  showScrollToTop.value = false
}, { flush: 'post' })
</script>

<template>
  <div class="dashboard-shell" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <Sidebar
      :mobile-open="mobileNavOpen"
      :collapsed="sidebarCollapsed"
      :active-page="props.activePage"
      @close="mobileNavOpen = false"
      @expand-sidebar="sidebarCollapsed = false"
    />
    <button
      v-if="mobileNavOpen"
      class="sidebar-backdrop"
      aria-label="Close navigation"
      @click="mobileNavOpen = false"
    />

    <main class="main-panel">
      <Topbar
        :page-title="props.pageTitle"
        :sidebar-collapsed="sidebarCollapsed"
        @toggle-navigation="mobileNavOpen = !mobileNavOpen"
        @toggle-sidebar="sidebarCollapsed = !sidebarCollapsed"
      />
      <div
        ref="contentElement"
        class="dashboard-content"
        @scroll.passive="updateScrollState"
      >
        <slot />
      </div>
    </main>
    <button
      v-if="showScrollToTop"
      class="scroll-to-top"
      type="button"
      aria-label="Back to top"
      title="Back to top"
      @click="scrollToTop"
    >
      <i class="bi bi-arrow-up" aria-hidden="true"></i>
    </button>
  </div>
</template>
