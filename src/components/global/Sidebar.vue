<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps<{ mobileOpen: boolean; collapsed: boolean; activePage: string }>()
const emit = defineEmits<{ close: []; expandSidebar: [] }>()
const reportsOpen = ref(false)

const primaryLinks: { label: string; icon: string; to?: string }[] = [
  { label: 'Overview', icon: 'bi-grid-1x2-fill', to: '/' },
  { label: 'Orders', icon: 'bi-bag', to: '/orders' },
  { label: 'Products', icon: 'bi-box-seam', to: '/products' },
  { label: 'Customers', icon: 'bi-people' },
]

const managementLinks: { label: string; icon: string; to?: string }[] = [
  { label: 'User Management', icon: 'bi-person-gear', to: '/users' },
  { label: 'Notifications', icon: 'bi-bell', to: '/notifications' },
]

const reportLinks = ['Revenue', 'Orders', 'Products']

function toggleReports() {
  if (props.collapsed) {
    emit('expandSidebar')
    reportsOpen.value = true
    return
  }

  reportsOpen.value = !reportsOpen.value
}
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar-open': mobileOpen, 'sidebar-collapsed': collapsed }">
    <a class="brand-lockup" href="#" aria-label="Northstar home" @click="$emit('close')">
      <span class="brand-mark"><i class="bi bi-stars" aria-hidden="true"></i></span>
      <span class="brand-name">northstar<span>.</span></span>
    </a>

    <nav class="sidebar-nav" aria-label="Main navigation">
      <p class="nav-caption">WORKSPACE</p>
      <template v-for="link in primaryLinks" :key="link.label">
        <RouterLink
          v-if="link.to"
          :to="link.to"
          class="sidebar-link"
          :class="{ 'sidebar-link-active': link.label === activePage }"
          :title="collapsed ? link.label : undefined"
          @click="$emit('close')"
        >
          <i class="bi" :class="link.icon" aria-hidden="true"></i><span>{{ link.label }}</span>
          <span v-if="link.label === 'Orders'" class="nav-count">8</span>
        </RouterLink>
        <a
          v-else
          class="sidebar-link"
          :class="{ 'sidebar-link-active': link.label === activePage }"
          href="#"
          :title="collapsed ? link.label : undefined"
          @click="$emit('close')"
        >
          <i class="bi" :class="link.icon" aria-hidden="true"></i><span>{{ link.label }}</span>
          <span v-if="link.label === 'Orders'" class="nav-count">8</span>
        </a>
      </template>

      <div class="sidebar-dropdown" :class="{ 'sidebar-dropdown-open': reportsOpen }">
        <button
          class="sidebar-link sidebar-dropdown-toggle"
          type="button"
          :class="{ 'sidebar-link-active': reportsOpen }"
          aria-label="Reports"
          aria-controls="reports-submenu"
          :aria-expanded="reportsOpen"
          :title="collapsed ? 'Reports' : undefined"
          @click="toggleReports"
        >
          <i class="bi bi-file-earmark-bar-graph" aria-hidden="true"></i>
          <span>Reports</span>
          <i class="bi bi-chevron-down sidebar-dropdown-chevron" aria-hidden="true"></i>
        </button>
        <ul v-show="reportsOpen" id="reports-submenu" class="sidebar-submenu">
          <li v-for="report in reportLinks" :key="report">
            <a href="#" @click="emit('close')">{{ report }}</a>
          </li>
        </ul>
      </div>

      <p class="nav-caption management-caption">MANAGEMENT</p>
      <template v-for="link in managementLinks" :key="link.label">
        <RouterLink
          v-if="link.to"
          :to="link.to"
          class="sidebar-link"
          :class="{ 'sidebar-link-active': link.label === activePage }"
          :title="collapsed ? link.label : undefined"
          @click="$emit('close')"
        >
          <i class="bi" :class="link.icon" aria-hidden="true"></i><span>{{ link.label }}</span>
        </RouterLink>
        <a
          v-else
          class="sidebar-link"
          :class="{ 'sidebar-link-active': link.label === activePage }"
          href="#"
          :title="collapsed ? link.label : undefined"
          @click="$emit('close')"
        >
          <i class="bi" :class="link.icon" aria-hidden="true"></i><span>{{ link.label }}</span>
        </a>
      </template>
    </nav>

    <div class="sidebar-bottom">
      <div class="sidebar-copyright">© 2024 Northstar Inc.</div>
    </div>
  </aside>
</template>
