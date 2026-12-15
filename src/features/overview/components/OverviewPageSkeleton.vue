<template>
  <div class="overview-page-skeleton" role="status" aria-label="Loading overview" aria-busy="true">
    <span class="visually-hidden">Loading overview...</span>

    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div class="overview-skeleton-heading">
        <span class="overview-skeleton-block overview-skeleton-eyebrow"></span>
        <span class="overview-skeleton-block overview-skeleton-title"></span>
        <span class="overview-skeleton-block overview-skeleton-subtitle"></span>
      </div>
      <span class="overview-skeleton-block overview-skeleton-button"></span>
    </section>

    <section class="stats-grid" aria-hidden="true">
      <article v-for="card in 4" :key="card" class="dashboard-card stat-card overview-skeleton-stat">
        <div class="overview-skeleton-stat-top">
          <span class="overview-skeleton-block overview-skeleton-stat-label"></span>
          <span class="overview-skeleton-block overview-skeleton-stat-icon"></span>
        </div>
        <span class="overview-skeleton-block overview-skeleton-stat-value"></span>
        <span class="overview-skeleton-block overview-skeleton-stat-foot"></span>
      </article>
    </section>

    <section class="row g-4 dashboard-row" aria-hidden="true">
      <div class="col-12 col-xl-8">
        <section class="dashboard-card revenue-card h-100 overview-skeleton-revenue">
          <div class="card-heading">
            <div class="overview-skeleton-card-heading">
              <span class="overview-skeleton-block overview-skeleton-revenue-title"></span>
              <span class="overview-skeleton-block overview-skeleton-revenue-caption"></span>
            </div>
            <span class="overview-skeleton-block overview-skeleton-period"></span>
          </div>
          <div class="overview-skeleton-revenue-summary">
            <span class="overview-skeleton-block overview-skeleton-revenue-amount"></span>
            <span class="overview-skeleton-block overview-skeleton-revenue-change"></span>
            <span class="overview-skeleton-block overview-skeleton-revenue-period"></span>
          </div>
          <div class="chart-wrap overview-skeleton-chart-wrap">
            <div class="chart-y-labels">
              <span v-for="label in 6" :key="label" class="overview-skeleton-block overview-skeleton-axis-label"></span>
            </div>
            <div class="overview-skeleton-chart">
              <div class="overview-skeleton-chart-grid">
                <span v-for="line in 6" :key="line"></span>
              </div>
              <div class="overview-skeleton-bars">
                <span v-for="bar in 6" :key="bar" class="overview-skeleton-block"></span>
              </div>
              <div class="overview-skeleton-months">
                <span v-for="month in 6" :key="month" class="overview-skeleton-block"></span>
              </div>
            </div>
          </div>
          <div class="overview-skeleton-legend">
            <span class="overview-skeleton-block overview-skeleton-legend-dot"></span>
            <span class="overview-skeleton-block overview-skeleton-legend-label"></span>
            <span class="overview-skeleton-block overview-skeleton-legend-period"></span>
          </div>
        </section>
      </div>

      <div class="col-12 col-xl-4">
        <section class="dashboard-card channels-card h-100 overview-skeleton-channels">
          <div class="card-heading">
            <div class="overview-skeleton-card-heading">
              <span class="overview-skeleton-block overview-skeleton-channel-title"></span>
              <span class="overview-skeleton-block overview-skeleton-channel-caption"></span>
            </div>
            <span class="overview-skeleton-block overview-skeleton-more"></span>
          </div>
          <div class="overview-skeleton-channel-total">
            <span class="overview-skeleton-block overview-skeleton-channel-amount"></span>
            <span class="overview-skeleton-block overview-skeleton-channel-change"></span>
          </div>
          <div class="overview-skeleton-channel-track">
            <span v-for="segment in 3" :key="segment" class="overview-skeleton-block"></span>
          </div>
          <div class="overview-skeleton-channel-list">
            <div v-for="row in 3" :key="row" class="overview-skeleton-channel-row">
              <span class="overview-skeleton-channel-name">
                <span class="overview-skeleton-block overview-skeleton-channel-dot"></span>
                <span class="overview-skeleton-block overview-skeleton-channel-label"></span>
              </span>
              <span class="overview-skeleton-block overview-skeleton-channel-value"></span>
            </div>
          </div>
        </section>
      </div>
    </section>

    <section class="dashboard-row" aria-hidden="true">
      <section class="dashboard-card orders-card overview-skeleton-orders">
        <div class="card-heading orders-heading">
          <div class="overview-skeleton-card-heading">
            <span class="overview-skeleton-block overview-skeleton-orders-title"></span>
            <span class="overview-skeleton-block overview-skeleton-orders-caption"></span>
          </div>
          <span class="overview-skeleton-block overview-skeleton-view-all"></span>
        </div>

        <div class="overview-skeleton-orders-table-wrap">
          <div class="overview-skeleton-orders-toolbar">
            <span class="overview-skeleton-block overview-skeleton-page-size"></span>
            <span class="overview-skeleton-block overview-skeleton-export"></span>
          </div>
          <table class="table orders-table align-middle mb-0">
            <thead>
              <tr>
                <th v-for="column in 6" :key="column">
                  <span class="overview-skeleton-block overview-skeleton-column-title"></span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in 4" :key="row" class="data-table-row">
                <td v-for="column in 6" :key="column">
                  <div v-if="column === 2" class="overview-skeleton-customer">
                    <span class="overview-skeleton-block overview-skeleton-avatar"></span>
                    <span class="overview-skeleton-block overview-skeleton-cell"></span>
                  </div>
                  <span v-else class="overview-skeleton-block overview-skeleton-cell"></span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="overview-skeleton-table-footer">
            <span class="overview-skeleton-block overview-skeleton-count"></span>
            <span class="overview-skeleton-block overview-skeleton-pagination"></span>
          </div>
        </div>

        <div class="overview-skeleton-order-cards">
          <article v-for="card in 4" :key="card" class="overview-skeleton-order-card">
            <div class="overview-skeleton-order-card-heading">
              <span class="overview-skeleton-block overview-skeleton-avatar"></span>
              <span class="overview-skeleton-block overview-skeleton-cell"></span>
            </div>
            <div class="overview-skeleton-order-card-fields">
              <span v-for="field in 5" :key="field" class="overview-skeleton-block overview-skeleton-mobile-cell"></span>
            </div>
          </article>
        </div>
      </section>
    </section>

    <footer class="dashboard-footer">
      <span class="overview-skeleton-block overview-skeleton-copyright"></span>
    </footer>
  </div>
</template>

<style scoped src="../styles/overview-page-skeleton.css"></style>
