<template>
  <div class="orders-page-skeleton" role="status" aria-label="Loading orders" aria-busy="true">
    <span class="visually-hidden">Loading orders...</span>

    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div class="orders-skeleton-heading">
        <span class="orders-skeleton-block orders-skeleton-eyebrow"></span>
        <span class="orders-skeleton-block orders-skeleton-title"></span>
        <span class="orders-skeleton-block orders-skeleton-subtitle"></span>
      </div>
    </section>

    <section class="orders-stats-grid" aria-hidden="true">
      <article v-for="card in 4" :key="card" class="orders-stat-card">
        <span class="orders-skeleton-block orders-skeleton-stat-icon"></span>
        <span class="orders-skeleton-block orders-skeleton-stat-label"></span>
        <span class="orders-skeleton-block orders-skeleton-stat-value"></span>
      </article>
    </section>

    <section class="dashboard-card orders-management-card" aria-hidden="true">
      <div class="orders-management-heading">
        <div class="orders-skeleton-heading">
          <span class="orders-skeleton-block orders-skeleton-section-title"></span>
          <span class="orders-skeleton-block orders-skeleton-section-subtitle"></span>
        </div>
      </div>
      <div class="orders-skeleton-block orders-skeleton-filter-bar"></div>
      <div class="orders-skeleton-block orders-skeleton-toolbar"></div>
      <div class="orders-skeleton-table">
        <div v-for="row in 6" :key="row" class="orders-skeleton-row">
          <span class="orders-skeleton-block orders-skeleton-avatar"></span>
          <span class="orders-skeleton-block orders-skeleton-cell orders-skeleton-cell-wide"></span>
          <span class="orders-skeleton-block orders-skeleton-cell"></span>
          <span class="orders-skeleton-block orders-skeleton-cell"></span>
          <span class="orders-skeleton-block orders-skeleton-cell"></span>
          <span class="orders-skeleton-block orders-skeleton-cell"></span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped src="../styles/orders-page-skeleton.css"></style>
