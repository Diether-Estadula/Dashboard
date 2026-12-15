<script setup lang="ts">
import '../styles/notifications-page-skeleton.css'
</script>

<template>
  <div class="notifications-page-skeleton" role="status" aria-label="Loading notifications" aria-busy="true">
    <span class="visually-hidden">Loading notifications...</span>

    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div class="notifications-skeleton-heading">
        <span class="notifications-skeleton-block notifications-skeleton-eyebrow"></span>
        <span class="notifications-skeleton-block notifications-skeleton-title"></span>
        <span class="notifications-skeleton-block notifications-skeleton-subtitle"></span>
      </div>
      <span class="notifications-skeleton-block notifications-skeleton-total"></span>
    </section>

    <section class="dashboard-card notifications-card" aria-hidden="true">
      <div class="notifications-card-header">
        <div class="notifications-skeleton-heading">
          <span class="notifications-skeleton-block notifications-skeleton-section-title"></span>
          <span class="notifications-skeleton-block notifications-skeleton-section-caption"></span>
        </div>
        <span class="notifications-skeleton-block notifications-skeleton-unread"></span>
      </div>
      <div class="notifications-skeleton-list">
        <div v-for="row in 6" :key="row" class="notifications-skeleton-entry">
          <span class="notifications-skeleton-block notifications-skeleton-icon"></span>
          <span class="notifications-skeleton-copy">
            <span class="notifications-skeleton-block notifications-skeleton-line notifications-skeleton-line-title"></span>
            <span class="notifications-skeleton-block notifications-skeleton-line notifications-skeleton-line-message"></span>
            <span class="notifications-skeleton-block notifications-skeleton-line notifications-skeleton-line-time"></span>
          </span>
        </div>
      </div>
    </section>
  </div>
</template>
