import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './styles/main.css'
import './components/global/styles/responsive-data-table.css'
import './components/global/styles/sidebar.css'
import './components/global/styles/stat-card.css'
import './components/global/styles/toast-alert.css'
import './components/global/styles/topbar.css'
import './components/global/styles/notifications.css'
import './components/global/styles/user-avatar.css'
import App from './App.vue'
import router from './router'
import { initializeTheme } from './composables/useTheme'
import './styles/themes.css'

initializeTheme()
createApp(App).use(router).mount('#app')
