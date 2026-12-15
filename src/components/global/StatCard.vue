<script setup lang="ts">
defineProps<{
  label: string
  value: string
  change: string
  comparison: string
  icon: string
  tone: string
}>()
</script>

<template>
  <article class="dashboard-card stat-card">
    <div class="stat-card-top">
      <span class="stat-label">{{ label }}</span>
      <span class="stat-icon" :class="`stat-icon-${tone}`"><i class="bi" :class="icon" aria-hidden="true"></i></span>
    </div>
    <div class="stat-value">{{ value }}</div>
    <div class="stat-foot">
      <span class="positive-change"><i class="bi bi-arrow-up-right" aria-hidden="true"></i>{{ change }}</span>
      <span class="stat-comparison">{{ comparison }}</span>
      <i class="bi bi-three-dots stat-more" aria-hidden="true"></i>
    </div>
  </article>
</template>
