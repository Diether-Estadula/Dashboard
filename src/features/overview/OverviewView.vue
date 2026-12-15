<script setup lang="ts">
import OverviewPageSkeleton from './components/OverviewPageSkeleton.vue'
import RecentOrders from './components/RecentOrders.vue'
import RevenueChart from './components/RevenueChart.vue'
import StatCard from '../../components/global/StatCard.vue'
import { useDemoPageLoading } from '../../composables/useDemoPageLoading'
import './styles/overview-view.css'
import './styles/recent-orders.css'
import './styles/revenue-chart.css'

const isLoading = useDemoPageLoading()

const stats = [
  {
    label: 'Total revenue',
    value: '$48,294',
    change: '+12.8%',
    comparison: 'vs. last month',
    icon: 'bi-currency-dollar',
    tone: 'violet',
  },
  {
    label: 'Orders',
    value: '1,284',
    change: '+8.2%',
    comparison: 'vs. last month',
    icon: 'bi-bag-check',
    tone: 'blue',
  },
  {
    label: 'Active customers',
    value: '8,549',
    change: '+4.6%',
    comparison: 'vs. last month',
    icon: 'bi-people',
    tone: 'orange',
  },
  {
    label: 'Conversion rate',
    value: '3.64%',
    change: '+1.2%',
    comparison: 'vs. last month',
    icon: 'bi-graph-up-arrow',
    tone: 'green',
  },
]
</script>

<template>
  <OverviewPageSkeleton v-if="isLoading" />
  <template v-else>
    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <p class="eyebrow mb-2">MONDAY, OCTOBER 21, 2024</p>
        <h1 class="page-title mb-1">Good morning, Alex <span aria-hidden="true">✦</span></h1>
        <p class="page-subtitle mb-0">Here’s what’s happening with your store today.</p>
      </div>
      <button class="btn export-button">
        <i class="bi bi-download me-2" aria-hidden="true"></i>Export report
      </button>
    </section>

    <section class="stats-grid" aria-label="Store overview">
      <StatCard v-for="stat in stats" :key="stat.label" v-bind="stat" />
    </section>

    <section class="row dashboard-row">
      <div class="col-12 col-xl-8">
        <RevenueChart />
      </div>
      <div class="col-12 col-xl-4">
        <section class="dashboard-card channels-card h-100">
          <div class="card-heading">
            <div>
              <h2 class="section-title">Sales by channel</h2>
              <p class="section-caption">Where your customers find you</p>
            </div>
            <button class="icon-button" aria-label="More channel options">
              <i class="bi bi-three-dots" aria-hidden="true"></i>
            </button>
          </div>
          <div class="channel-total">
            <strong>$48,294</strong>
            <span class="positive-change"><i class="bi bi-arrow-up-right" aria-hidden="true"></i> 12.8%</span>
          </div>
          <div class="channel-track" role="img" aria-label="Website 54%, Marketplace 28%, Social 18%">
            <span class="channel-segment channel-web"></span>
            <span class="channel-segment channel-market"></span>
            <span class="channel-segment channel-social"></span>
          </div>
          <ul class="channel-list list-unstyled mb-0">
            <li>
              <span class="channel-label"><i class="channel-dot channel-web"></i>Website</span>
              <span class="channel-value">$26,078 <small>54%</small></span>
            </li>
            <li>
              <span class="channel-label"><i class="channel-dot channel-market"></i>Marketplace</span>
              <span class="channel-value">$13,522 <small>28%</small></span>
            </li>
            <li>
              <span class="channel-label"><i class="channel-dot channel-social"></i>Social media</span>
              <span class="channel-value">$8,694 <small>18%</small></span>
            </li>
          </ul>
        </section>
      </div>
    </section>

    <section class="dashboard-row">
      <RecentOrders />
    </section>
    <footer class="dashboard-footer">© 2024 Northstar. All rights reserved.</footer>
  </template>
</template>
