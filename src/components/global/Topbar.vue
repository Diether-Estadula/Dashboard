<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useTheme } from '../../composables/useTheme'
import { notifications } from '../../features/notifications/data/notifications'
import { profile } from '../../features/profile/data/profile'

defineProps<{ sidebarCollapsed: boolean; pageTitle: string }>()
defineEmits<{ toggleNavigation: []; toggleSidebar: [] }>()
const { theme, toggleTheme } = useTheme()
const notificationMenu = ref<HTMLDetailsElement | null>(null)
const profileMenu = ref<HTMLDetailsElement | null>(null)
const recentNotifications = notifications.slice(0, 5)
const unreadNotificationCount = notifications.filter((notification) => notification.unread).length

const closeProfileMenu = () => {
  if (profileMenu.value) profileMenu.value.open = false
}

const closeNotificationMenu = () => {
  if (notificationMenu.value) notificationMenu.value.open = false
}

const handleOutsidePointerDown = (event: PointerEvent) => {
  if (
    notificationMenu.value
    && event.target instanceof Node
    && !notificationMenu.value.contains(event.target)
  ) {
    closeNotificationMenu()
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || !notificationMenu.value?.open) return

  closeNotificationMenu()
  notificationMenu.value.querySelector('summary')?.focus()
}

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsidePointerDown)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointerDown)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <header class="topbar">
    <div class="topbar-left">
      <button class="mobile-menu-button" aria-label="Open navigation" @click="$emit('toggleNavigation')">
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>
      <button
        class="desktop-sidebar-toggle"
        :aria-label="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :title="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :aria-expanded="!sidebarCollapsed"
        @click="$emit('toggleSidebar')"
      >
        <i class="bi" :class="sidebarCollapsed ? 'bi-chevron-bar-right' : 'bi-chevron-bar-left'" aria-hidden="true"></i>
      </button>
      <div class="mx-3 breadcrumb-line"><span>Workspace</span><i class="bi bi-chevron-right" aria-hidden="true"></i><strong>{{ pageTitle }}</strong></div>
    </div>

    <div class="topbar-actions">
      <label class="search-box">
        <i class="bi bi-search" aria-hidden="true"></i>
        <input type="search" placeholder="Search anything..." aria-label="Search anything" />
        <kbd>⌘ K</kbd>
      </label>
      <button
        type="button"
        class="topbar-icon-button theme-toggle"
        :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-pressed="theme === 'dark'"
        :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="toggleTheme"
      >
        <i class="bi" :class="theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'" aria-hidden="true"></i>
      </button>
      <details ref="notificationMenu" class="notification-menu">
        <summary
          class="topbar-icon-button notification-button"
          :aria-label="`Notifications, ${unreadNotificationCount} unread`"
          title="Notifications"
        >
          <i class="bi bi-bell" aria-hidden="true"></i>
          <span v-if="unreadNotificationCount" class="notification-dot"></span>
        </summary>
        <div class="notification-dropdown">
          <header class="notification-dropdown-header">
            <div>
              <strong>Notifications</strong>
              <span>Latest 5 updates</span>
            </div>
            <span v-if="unreadNotificationCount" class="notification-dropdown-count">
              {{ unreadNotificationCount }} new
            </span>
          </header>
          <ul class="notification-preview-list">
            <li v-for="notification in recentNotifications" :key="notification.id">
              <RouterLink
                to="/notifications"
                class="notification-preview-item"
                :class="{ 'notification-preview-unread': notification.unread }"
                @click="closeNotificationMenu"
              >
                <span class="notification-preview-icon" :class="`notification-tone-${notification.tone}`" aria-hidden="true">
                  <i class="bi" :class="notification.icon"></i>
                </span>
                <span class="notification-preview-copy">
                  <strong>{{ notification.title }}</strong>
                  <span>{{ notification.message }}</span>
                  <small>{{ notification.time }}</small>
                </span>
                <span v-if="notification.unread" class="notification-preview-dot" aria-label="Unread"></span>
              </RouterLink>
            </li>
          </ul>
          <RouterLink to="/notifications" class="notification-dropdown-footer" @click="closeNotificationMenu">
            View all notifications
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </details>
      <span class="topbar-divider"></span>
      <details ref="profileMenu" class="profile-menu">
        <summary class="profile-trigger">
          <img class="profile-avatar" src="/images/avatars/default-user.svg" alt="" aria-hidden="true" />
          <span class="profile-copy"><strong>{{ profile.name }}</strong><small>{{ profile.position }}</small></span>
          <i class="bi bi-chevron-down profile-chevron" aria-hidden="true"></i>
        </summary>
        <div class="profile-dropdown">
          <div class="dropdown-user">
            <img class="profile-avatar" src="/images/avatars/default-user.svg" alt="" aria-hidden="true" />
            <span><strong>{{ profile.name }}</strong><small>{{ profile.email }}</small></span>
          </div>
          <RouterLink to="/profile" @click="closeProfileMenu">
            <i class="bi bi-person" aria-hidden="true"></i>My profile
          </RouterLink>
          <RouterLink to="/settings" @click="closeProfileMenu">
            <i class="bi bi-gear" aria-hidden="true"></i>Account settings
          </RouterLink>
          <a class="profile-sign-out" href="#"><i class="bi bi-box-arrow-right" aria-hidden="true"></i>Sign out</a>
        </div>
      </details>
    </div>
  </header>
</template>
