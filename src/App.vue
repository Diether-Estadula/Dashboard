<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import AppLoader from './components/global/AppLoader.vue'
import DashboardLayout from './components/global/DashboardLayout.vue'

const route = useRoute()
</script>

<template>
  <DashboardLayout :page-title="route.meta.pageTitle" :active-page="route.meta.activePage">
    <RouterView />
  </DashboardLayout>
  <AppLoader />
</template>
