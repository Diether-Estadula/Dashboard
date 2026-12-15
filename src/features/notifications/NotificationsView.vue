<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoPageLoading } from '../../composables/useDemoPageLoading'
import NotificationsPageSkeleton from './components/NotificationsPageSkeleton.vue'
import { notifications } from './data/notifications'
import './styles/notifications-view.css'

const isLoading = useDemoPageLoading()
const unreadCount = notifications.filter((notification) => notification.unread).length
const visibleCount = ref(10)
const visibleNotifications = computed(() => notifications.slice(0, visibleCount.value))
const hasMoreNotifications = computed(() => visibleCount.value < notifications.length)

const loadMoreNotifications = () => {
  visibleCount.value = Math.min(visibleCount.value + 10, notifications.length)
}
</script>

<template>
  <NotificationsPageSkeleton v-if="isLoading" />
  <template v-else>
    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <p class="eyebrow mb-2">UPDATES</p>
        <h1 class="page-title mb-1">Notifications</h1>
        <p class="page-subtitle mb-0">Stay up to date with orders, inventory, and team activity.</p>
      </div>
      <span class="notifications-total">
        <i class="bi bi-bell" aria-hidden="true"></i>
        {{ notifications.length }} notifications
      </span>
    </section>

    <section class="dashboard-card notifications-card" aria-labelledby="notifications-heading">
      <header class="notifications-card-header">
        <div>
          <h2 id="notifications-heading" class="section-title">All activity</h2>
          <p class="section-caption">Your latest store updates in one place.</p>
        </div>
        <span class="notifications-unread-count">{{ unreadCount }} unread</span>
      </header>

      <ul class="notifications-list">
        <li
          v-for="notification in visibleNotifications"
          :id="notification.id"
          :key="notification.id"
          class="notification-entry"
          :class="{ 'notification-entry-unread': notification.unread }"
        >
          <span class="notification-entry-icon" :class="`notification-tone-${notification.tone}`" aria-hidden="true">
            <i class="bi" :class="notification.icon"></i>
          </span>
          <div class="notification-entry-copy">
            <div class="notification-entry-heading">
              <h3>{{ notification.title }}</h3>
              <span v-if="notification.unread" class="notification-new-label">New</span>
            </div>
            <p>{{ notification.message }}</p>
            <time>{{ notification.time }}</time>
          </div>
        </li>
      </ul>

      <footer class="notifications-card-footer">
        <span>Showing {{ visibleNotifications.length }} of {{ notifications.length }} notifications</span>
        <button v-if="hasMoreNotifications" type="button" class="notifications-view-more" @click="loadMoreNotifications">
          View 10 more
          <i class="bi bi-arrow-down" aria-hidden="true"></i>
        </button>
      </footer>
    </section>
  </template>
</template>
