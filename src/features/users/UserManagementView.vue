<script setup lang="ts">
import { computed, ref } from 'vue'
import DropdownSelect, { type DropdownSelectOption } from '../../components/global/DropdownSelect.vue'
import ResponsiveDataTable, { type DataTableColumn } from '../../components/global/ResponsiveDataTable.vue'
import ToastAlert from '../../components/global/ToastAlert.vue'
import UserAvatar from '../../components/global/UserAvatar.vue'
import UserAccountModal from './components/UserAccountModal.vue'
import UserActionsMenu from './components/UserActionsMenu.vue'
import { useDemoPageLoading } from '../../composables/useDemoPageLoading'
import type {
  ManagedUser,
  UserAccountFormValues,
  UserDialogMode,
  UserRole,
  UserStatus,
} from './types/managed-user'
import './styles/user-management.css'

const users = ref<ManagedUser[]>([
  { id: 'USR-001', name: 'Ava Bennett', avatarUrl: '/images/avatars/ava-bennett.svg', email: 'ava.bennett@northstar.example', role: 'Administrator', department: 'Operations', joined: 'Oct 18, 2024', status: 'Active' },
  { id: 'USR-002', name: 'Noah Patel', avatarUrl: '/images/avatars/noah-patel.svg', email: 'noah.patel@northstar.example', role: 'Manager', department: 'Sales', joined: 'Oct 17, 2024', status: 'Active' },
  { id: 'USR-003', name: 'Mia Chen', avatarUrl: '/images/avatars/mia-chen.svg', email: 'mia.chen@northstar.example', role: 'Editor', department: 'Marketing', joined: 'Oct 16, 2024', status: 'Active' },
  { id: 'USR-004', name: 'Ethan Brooks', avatarUrl: '/images/avatars/ethan-brooks.svg', email: 'ethan.brooks@northstar.example', role: 'Viewer', department: 'Support', joined: 'Oct 15, 2024', status: 'Active' },
  { id: 'USR-005', name: 'Sofia Martinez', avatarUrl: '/images/avatars/sofia-martinez.svg', email: 'sofia.martinez@northstar.example', role: 'Manager', department: 'Finance', joined: 'Oct 14, 2024', status: 'Active' },
  { id: 'USR-006', name: 'Liam Johnson', avatarUrl: '/images/avatars/liam-johnson.svg', email: 'liam.johnson@northstar.example', role: 'Editor', department: 'Operations', joined: 'Oct 12, 2024', status: 'Active' },
  { id: 'USR-007', name: 'Harper Kim', avatarUrl: '/images/avatars/harper-kim.svg', email: 'harper.kim@northstar.example', role: 'Viewer', department: 'Product', joined: 'Oct 11, 2024', status: 'Active' },
  { id: 'USR-008', name: 'Oliver Davis', avatarUrl: '/images/avatars/oliver-davis.svg', email: 'oliver.davis@northstar.example', role: 'Administrator', department: 'IT', joined: 'Oct 10, 2024', status: 'Active' },
  { id: 'USR-009', name: 'Grace Wilson', avatarUrl: '/images/avatars/grace-wilson.svg', email: 'grace.wilson@northstar.example', role: 'Editor', department: 'Marketing', joined: 'Oct 09, 2024', status: 'Deactivated' },
  { id: 'USR-010', name: 'Lucas Brown', avatarUrl: '/images/avatars/lucas-brown.svg', email: 'lucas.brown@northstar.example', role: 'Viewer', department: 'Sales', joined: 'Oct 08, 2024', status: 'Active' },
  { id: 'USR-011', name: 'Amelia Garcia', avatarUrl: '/images/avatars/amelia-garcia.svg', email: 'amelia.garcia@northstar.example', role: 'Manager', department: 'Support', joined: 'Oct 07, 2024', status: 'Active' },
  { id: 'USR-012', name: 'Henry Moore', avatarUrl: '/images/avatars/henry-moore.svg', email: 'henry.moore@northstar.example', role: 'Viewer', department: 'Finance', joined: 'Oct 06, 2024', status: 'Deactivated' },
])
const userAvatars = users.value.map((user) => user.avatarUrl)

const searchQuery = ref('')
const selectedRole = ref<'all' | UserRole>('all')
const selectedStatus = ref<'all' | UserStatus>('all')
const dialogOpen = ref(false)
const dialogMode = ref<UserDialogMode>('create')
const activeUser = ref<ManagedUser | null>(null)
const toastVisible = ref(false)
const toastMessage = ref('')
const isLoading = useDemoPageLoading()
let nextUserNumber = users.value.length + 1

const roleOptions: DropdownSelectOption<'all' | UserRole>[] = [
  { value: 'all', label: 'All roles' },
  { value: 'Administrator', label: 'Administrator' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
]
const statusOptions: DropdownSelectOption<'all' | UserStatus>[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Deactivated', label: 'Deactivated' },
]
const columns: DataTableColumn[] = [
  { key: 'name', label: 'USER' },
  { key: 'email', label: 'EMAIL' },
  { key: 'role', label: 'ROLE' },
  { key: 'department', label: 'DEPARTMENT' },
  { key: 'joined', label: 'DATE ADDED' },
  { key: 'status', label: 'STATUS' },
  { key: 'actions', label: 'ACTIONS', exportable: false },
]
const existingEmails = computed(() => users.value.map((user) => user.email))
const filteredUsers = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return users.value.filter((user) =>
    (!query || [user.name, user.email, user.role, user.department, user.id]
      .some((value) => value.toLowerCase().includes(query)))
    && (selectedRole.value === 'all' || user.role === selectedRole.value)
    && (selectedStatus.value === 'all' || user.status === selectedStatus.value),
  )
})
const emptyMessage = computed(() => searchQuery.value.trim()
  ? `No accounts match “${searchQuery.value.trim()}”.`
  : 'No accounts match the selected filters.')
const userStats = computed(() => [
  {
    label: 'Total accounts',
    value: String(users.value.length),
    detail: 'Across all roles',
    icon: 'bi-people',
    tone: 'blue',
  },
  {
    label: 'Active accounts',
    value: String(users.value.filter((user) => user.status === 'Active').length),
    detail: 'Access enabled',
    icon: 'bi-person-check',
    tone: 'green',
  },
  {
    label: 'Deactivated',
    value: String(users.value.filter((user) => user.status === 'Deactivated').length),
    detail: 'Access paused',
    icon: 'bi-person-slash',
    tone: 'orange',
  },
])

const showToast = (message: string) => {
  toastVisible.value = false
  toastMessage.value = message
  toastVisible.value = true
}

const openDialog = (mode: UserDialogMode, user: ManagedUser | null = null) => {
  activeUser.value = user
  dialogMode.value = mode
  dialogOpen.value = true
}

const clearFilters = () => {
  searchQuery.value = ''
  selectedRole.value = 'all'
  selectedStatus.value = 'all'
}

const createUserId = () => {
  let id = `USR-${String(nextUserNumber).padStart(3, '0')}`
  while (users.value.some((user) => user.id === id)) {
    nextUserNumber += 1
    id = `USR-${String(nextUserNumber).padStart(3, '0')}`
  }
  nextUserNumber += 1
  return id
}

const handleSave = (values: UserAccountFormValues) => {
  if (dialogMode.value === 'create') {
    const joined = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(new Date())
    const id = createUserId()
    users.value.unshift({
      ...values,
      id,
      avatarUrl: userAvatars[(Number(id.slice(4)) - 1) % userAvatars.length],
      joined,
      status: 'Active',
    })
    showToast(`${values.name}’s account was created.`)
    return
  }

  if (dialogMode.value !== 'edit' || !activeUser.value) return

  const userIndex = users.value.findIndex((user) => user.id === activeUser.value?.id)
  if (userIndex === -1) return

  users.value[userIndex] = { ...users.value[userIndex], ...values }
  showToast(`${values.name}’s account was updated.`)
}

const toggleUserStatus = (user: ManagedUser) => {
  const userIndex = users.value.findIndex((item) => item.id === user.id)
  if (userIndex === -1) return

  const nextStatus: UserStatus = user.status === 'Active' ? 'Deactivated' : 'Active'
  users.value[userIndex] = { ...users.value[userIndex], status: nextStatus }
  showToast(`${user.name}’s account was ${nextStatus === 'Active' ? 'reactivated' : 'deactivated'}.`)
}

const deleteUser = () => {
  if (!activeUser.value) return

  const deletedName = activeUser.value.name
  users.value = users.value.filter((user) => user.id !== activeUser.value?.id)
  activeUser.value = null
  showToast(`${deletedName}’s account was deleted.`)
}

const statusClass = (status: UserStatus) => `user-status-${status.toLowerCase()}`
</script>

<template>
  <div v-if="isLoading" class="user-page-skeleton" role="status" aria-label="Loading user management" aria-busy="true">
    <span class="visually-hidden">Loading user management...</span>
    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div class="user-skeleton-heading">
        <span class="user-skeleton-block user-skeleton-eyebrow"></span>
        <span class="user-skeleton-block user-skeleton-title"></span>
        <span class="user-skeleton-block user-skeleton-subtitle"></span>
      </div>
      <span class="user-skeleton-block user-skeleton-button"></span>
    </section>
    <section class="user-stats-grid" aria-hidden="true">
      <article v-for="card in 3" :key="card" class="user-stat-card">
        <span class="user-skeleton-block user-skeleton-stat-icon"></span>
        <span class="user-skeleton-block user-skeleton-stat-label"></span>
        <span class="user-skeleton-block user-skeleton-stat-value"></span>
      </article>
    </section>
    <section class="dashboard-card users-card" aria-hidden="true">
      <div class="users-card-heading">
        <span class="user-skeleton-block user-skeleton-section-title"></span>
        <span class="user-skeleton-block user-skeleton-section-subtitle"></span>
      </div>
      <div class="user-skeleton-block user-skeleton-filter-bar"></div>
      <div class="user-skeleton-table">
        <div v-for="row in 6" :key="row" class="user-skeleton-table-row">
          <span class="user-skeleton-block user-skeleton-avatar"></span>
          <span class="user-skeleton-block user-skeleton-cell user-skeleton-cell-wide"></span>
          <span class="user-skeleton-block user-skeleton-cell"></span>
          <span class="user-skeleton-block user-skeleton-cell"></span>
          <span class="user-skeleton-block user-skeleton-cell"></span>
        </div>
      </div>
    </section>
  </div>
  <template v-else>
    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <p class="eyebrow mb-2">ACCESS CONTROL</p>
        <h1 class="page-title mb-1">User Management</h1>
        <p class="page-subtitle mb-0">Create accounts and manage team access.</p>
      </div>
      <button type="button" class="user-add-button" @click="openDialog('create')">
        <i class="bi bi-plus-lg" aria-hidden="true"></i>
        Create account
      </button>
    </section>

    <section class="user-stats-grid" aria-label="User account summary">
      <article v-for="stat in userStats" :key="stat.label" class="user-stat-card">
        <span class="user-stat-icon" :class="`user-stat-icon-${stat.tone}`">
          <i class="bi" :class="stat.icon" aria-hidden="true"></i>
        </span>
        <div class="user-stat-copy">
          <span>{{ stat.label }}</span>
          <strong>{{ stat.value }}</strong>
          <small>{{ stat.detail }}</small>
        </div>
      </article>
    </section>

    <section class="dashboard-card users-card">
      <div class="users-card-heading">
        <div>
          <h2 class="section-title">Accounts</h2>
          <p class="section-caption">Manage user profiles, roles, and account access.</p>
        </div>
      </div>

      <div class="users-filters" role="group" aria-label="User filters">
        <span class="users-filter-title"><i class="bi bi-funnel" aria-hidden="true"></i>Filters</span>
        <div class="users-filter-control">
          <span>Role</span>
          <DropdownSelect v-model="selectedRole" label="Filter by role" :options="roleOptions" />
        </div>
        <div class="users-filter-control">
          <span>Status</span>
          <DropdownSelect v-model="selectedStatus" label="Filter by status" :options="statusOptions" />
        </div>
        <button type="button" class="users-filter-reset" @click="clearFilters">Clear filters</button>
      </div>

      <ResponsiveDataTable
        :columns="columns"
        :rows="filteredUsers"
        row-key="id"
        table-class="users-table"
        export-file-name="user-accounts"
        :empty-message="emptyMessage"
      >
        <template #toolbar-search>
          <label class="users-search">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input v-model="searchQuery" type="search" placeholder="Search users..." aria-label="Search users" />
          </label>
        </template>
        <template #empty-state="{ message }">
          <div class="users-empty-state">
            <span class="users-empty-icon" aria-hidden="true"><i class="bi bi-people"></i></span>
            <h3>No users found</h3>
            <p>{{ message }}</p>
            <button type="button" @click="clearFilters">Clear search and filters</button>
          </div>
        </template>
        <template #cell-name="{ row }">
          <span class="user-cell">
            <UserAvatar :src="row.avatarUrl" />
            <span class="user-copy">
              <strong>{{ row.name }}</strong>
              <small>{{ row.id }}</small>
            </span>
          </span>
        </template>
        <template #cell-role="{ value }">
          <span class="user-role-badge">{{ value }}</span>
        </template>
        <template #cell-status="{ row }">
          <span class="user-status-badge" :class="statusClass(row.status)">
            <i aria-hidden="true"></i>{{ row.status }}
          </span>
        </template>
        <template #cell-actions="{ row }">
          <UserActionsMenu
            :user-name="row.name"
            :is-active="row.status === 'Active'"
            @view="openDialog('view', row)"
            @edit="openDialog('edit', row)"
            @toggle-status="toggleUserStatus(row)"
            @delete="openDialog('delete', row)"
          />
        </template>
      </ResponsiveDataTable>
    </section>

    <UserAccountModal
      :open="dialogOpen"
      :mode="dialogMode"
      :user="activeUser"
      :existing-emails="existingEmails"
      @close="dialogOpen = false"
      @save="handleSave"
      @edit="dialogMode = 'edit'"
      @delete="deleteUser"
    />
    <ToastAlert :show="toastVisible" :message="toastMessage" @close="toastVisible = false" />

    <footer class="dashboard-footer">© 2024 Northstar. All rights reserved.</footer>
  </template>
</template>
