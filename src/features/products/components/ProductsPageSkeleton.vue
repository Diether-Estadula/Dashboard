<template>
  <div class="products-page-skeleton" role="status" aria-label="Loading products" aria-busy="true">
    <span class="visually-hidden">Loading products...</span>

    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div class="products-skeleton-heading">
        <span class="products-skeleton-block products-skeleton-eyebrow"></span>
        <span class="products-skeleton-block products-skeleton-title"></span>
        <span class="products-skeleton-block products-skeleton-subtitle"></span>
      </div>
      <span class="products-skeleton-block products-skeleton-button"></span>
    </section>

    <section class="stats-grid" aria-hidden="true">
      <article v-for="card in 4" :key="card" class="dashboard-card stat-card products-skeleton-stat">
        <div class="products-skeleton-stat-top">
          <span class="products-skeleton-block products-skeleton-stat-label"></span>
          <span class="products-skeleton-block products-skeleton-stat-icon"></span>
        </div>
        <span class="products-skeleton-block products-skeleton-stat-value"></span>
        <span class="products-skeleton-block products-skeleton-stat-foot"></span>
      </article>
    </section>

    <section class="dashboard-row dashboard-card products-card products-skeleton-card" aria-hidden="true">
      <div class="products-toolbar">
        <div class="products-skeleton-heading">
          <span class="products-skeleton-block products-skeleton-section-title"></span>
          <span class="products-skeleton-block products-skeleton-section-caption"></span>
        </div>
      </div>

      <div class="products-filters">
        <span class="products-skeleton-block products-skeleton-filter-title"></span>
        <span class="products-skeleton-block products-skeleton-filter"></span>
        <span class="products-skeleton-block products-skeleton-filter"></span>
        <span class="products-skeleton-block products-skeleton-filter-reset"></span>
      </div>

      <div class="products-skeleton-table-toolbar">
        <span class="products-skeleton-block products-skeleton-page-size"></span>
        <div class="products-skeleton-toolbar-actions">
          <span class="products-skeleton-block products-skeleton-search"></span>
          <span class="products-skeleton-block products-skeleton-export"></span>
        </div>
      </div>

      <div class="products-skeleton-table-wrap">
        <table class="table orders-table products-table align-middle mb-0">
          <thead>
            <tr>
              <th v-for="column in 10" :key="column">
                <span class="products-skeleton-block products-skeleton-column-title"></span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in 8" :key="row" class="data-table-row">
              <td v-for="column in 10" :key="column">
                <div v-if="column === 1" class="products-skeleton-product">
                  <span class="products-skeleton-block products-skeleton-product-image"></span>
                  <span class="products-skeleton-product-copy">
                    <span class="products-skeleton-block products-skeleton-product-name"></span>
                    <span class="products-skeleton-block products-skeleton-product-variant"></span>
                  </span>
                </div>
                <span v-else class="products-skeleton-block products-skeleton-cell"></span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="products-skeleton-cards">
        <article v-for="card in 6" :key="card" class="products-skeleton-mobile-card">
          <div class="products-skeleton-mobile-heading">
            <span class="products-skeleton-block products-skeleton-product-image"></span>
            <span class="products-skeleton-product-copy">
              <span class="products-skeleton-block products-skeleton-product-name"></span>
              <span class="products-skeleton-block products-skeleton-product-variant"></span>
            </span>
          </div>
          <div class="products-skeleton-mobile-fields">
            <span v-for="field in 8" :key="field" class="products-skeleton-mobile-field">
              <span class="products-skeleton-block products-skeleton-mobile-label"></span>
              <span class="products-skeleton-block products-skeleton-mobile-value"></span>
            </span>
          </div>
        </article>
      </div>

      <div class="products-skeleton-footer">
        <span class="products-skeleton-block products-skeleton-footer-count"></span>
        <span class="products-skeleton-block products-skeleton-pagination"></span>
      </div>
    </section>

    <footer class="dashboard-footer">
      <span class="products-skeleton-block products-skeleton-copyright"></span>
    </footer>
  </div>
</template>

<style scoped src="../styles/products-page-skeleton.css"></style>
