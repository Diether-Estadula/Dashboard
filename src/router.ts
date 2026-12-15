import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import OverviewView from './features/overview/OverviewView.vue'
import OrdersView from './features/orders/OrdersView.vue'
import ProductsView from './features/products/ProductsView.vue'
import UserManagementView from './features/users/UserManagementView.vue'
import NotificationsView from './features/notifications/NotificationsView.vue'
import ProfileView from './features/profile/ProfileView.vue'
import AccountSettingsView from './features/settings/AccountSettingsView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    pageTitle: string
    activePage: string
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'overview',
    component: OverviewView,
    meta: { pageTitle: 'Overview', activePage: 'Overview' },
  },
  {
    path: '/orders',
    name: 'orders',
    component: OrdersView,
    meta: { pageTitle: 'Orders', activePage: 'Orders' },
  },
  {
    path: '/products',
    name: 'products',
    component: ProductsView,
    meta: { pageTitle: 'Products', activePage: 'Products' },
  },
  {
    path: '/users',
    name: 'users',
    component: UserManagementView,
    meta: { pageTitle: 'User Management', activePage: 'User Management' },
  },
  {
    path: '/notifications',
    name: 'notifications',
    component: NotificationsView,
    meta: { pageTitle: 'Notifications', activePage: 'Notifications' },
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: { pageTitle: 'My Profile', activePage: 'My Profile' },
  },
  {
    path: '/settings',
    name: 'settings',
    component: AccountSettingsView,
    meta: { pageTitle: 'Account settings', activePage: 'Account settings' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.afterEach((to) => {
  document.title = `Northstar — ${to.meta.pageTitle}`
})

export default router
