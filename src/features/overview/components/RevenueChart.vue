<script setup lang="ts">
const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
</script>

<template>
  <section class="dashboard-card revenue-card h-100">
    <div class="card-heading">
      <div>
        <h2 class="section-title">Revenue overview</h2>
        <p class="section-caption">Track your store’s performance over time</p>
      </div>
      <button class="period-select">Last 6 months <i class="bi bi-chevron-down" aria-hidden="true"></i></button>
    </div>
    <div class="revenue-summary">
      <strong>$48,294<span>.00</span></strong>
      <span class="positive-change"><i class="bi bi-arrow-up-right" aria-hidden="true"></i> 12.8%</span>
      <span class="summary-period">vs. previous 6 months</span>
    </div>
    <div class="chart-wrap">
      <div class="chart-y-labels" aria-hidden="true">
        <span>$50k</span><span>$40k</span><span>$30k</span><span>$20k</span><span>$10k</span><span>$0</span>
      </div>
      <div class="chart-canvas">
        <svg class="revenue-chart" viewBox="0 0 720 220" preserveAspectRatio="none" role="img" aria-label="Revenue trend increases from May to October">
          <defs>
            <linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color="#6558e8" stop-opacity=".17" />
              <stop offset="100%" stop-color="#6558e8" stop-opacity="0" />
            </linearGradient>
          </defs>
          <g class="chart-grid">
            <line x1="0" y1="8" x2="720" y2="8" />
            <line x1="0" y1="48" x2="720" y2="48" />
            <line x1="0" y1="88" x2="720" y2="88" />
            <line x1="0" y1="128" x2="720" y2="128" />
            <line x1="0" y1="168" x2="720" y2="168" />
            <line x1="0" y1="208" x2="720" y2="208" />
          </g>
          <path class="chart-area" d="M0 166 C42 157 74 144 106 151 S178 163 212 129 S278 123 318 137 S386 114 424 105 S494 119 530 82 S600 86 636 53 S690 48 720 25 L720 208 L0 208 Z" />
          <path class="chart-line" d="M0 166 C42 157 74 144 106 151 S178 163 212 129 S278 123 318 137 S386 114 424 105 S494 119 530 82 S600 86 636 53 S690 48 720 25" />
          <circle class="chart-highlight" cx="636" cy="53" r="5" />
          <circle class="chart-highlight-ring" cx="636" cy="53" r="10" />
        </svg>
        <div class="chart-x-labels" aria-hidden="true"><span v-for="month in months" :key="month">{{ month }}</span></div>
      </div>
    </div>
    <div class="chart-legend"><span class="legend-swatch"></span>Revenue <span class="legend-period">Monthly total</span></div>
  </section>
</template>
