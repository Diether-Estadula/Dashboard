<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ToastAlert from '../../components/global/ToastAlert.vue'
import UserAvatar from '../../components/global/UserAvatar.vue'
import ProfileEditForm from './components/ProfileEditForm.vue'
import { profile, type EditableProfileDetails } from './data/profile'
import './styles/profile-view.css'

const isEditing = ref(false)
const toastVisible = ref(false)
const toastMessage = ref('')
const profileDetails = computed(() => [
  { label: 'Name', value: profile.name, icon: 'bi-person' },
  { label: 'Phone number', value: profile.phone, icon: 'bi-telephone' },
  { label: 'Address', value: profile.address, icon: 'bi-geo-alt' },
  { label: 'Position', value: profile.position, icon: 'bi-briefcase' },
  { label: 'Employee ID', value: profile.employeeId, icon: 'bi-fingerprint' },
  { label: 'Email', value: profile.email, icon: 'bi-envelope' },
])

const accountSecurity = [
  { label: 'Two-step verification', value: 'Enabled', icon: 'bi-shield-check', isEnabled: true },
  { label: 'Password', value: 'Changed October 4, 2024', icon: 'bi-key', isEnabled: false },
  { label: 'Last sign in', value: 'Today at 9:42 AM', icon: 'bi-clock-history', isEnabled: false },
]

const saveProfile = (details: EditableProfileDetails) => {
  Object.assign(profile, details)
  isEditing.value = false
  toastMessage.value = 'Your profile details were saved successfully.'
  toastVisible.value = true
}
</script>

<template>
  <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
    <div>
      <p class="eyebrow mb-2">ACCOUNT</p>
      <h1 class="page-title mb-1">My Profile</h1>
      <p class="page-subtitle mb-0">Your personal details and account security.</p>
    </div>
  </section>

  <div class="profile-page-grid">
    <section class="dashboard-card profile-overview-card" aria-label="Profile photo">
      <div class="profile-avatar-stage">
        <span class="profile-avatar-decoration profile-avatar-decoration-one" aria-hidden="true"></span>
        <span class="profile-avatar-decoration profile-avatar-decoration-two" aria-hidden="true"></span>
        <UserAvatar :src="profile.avatarUrl" large class="profile-page-avatar" />
      </div>
      <span class="profile-account-status"><i aria-hidden="true"></i>Active account</span>
    </section>

    <div class="profile-page-details">
      <section class="dashboard-card profile-details-card" aria-labelledby="profile-details-heading">
        <header class="profile-section-header">
          <div>
            <h2 id="profile-details-heading" class="section-title">Personal information</h2>
            <p class="section-caption">Contact and account details for your profile.</p>
          </div>
          <button
            v-if="!isEditing"
            type="button"
            class="profile-edit-trigger"
            @click="isEditing = true"
          >
            <i class="bi bi-pencil" aria-hidden="true"></i>
            Edit details
          </button>
        </header>
        <ProfileEditForm
          v-if="isEditing"
          :profile="profile"
          @cancel="isEditing = false"
          @save="saveProfile"
        />
        <dl v-else class="profile-details-grid">
          <div v-for="detail in profileDetails" :key="detail.label" class="profile-detail">
            <dt><i class="bi" :class="detail.icon" aria-hidden="true"></i>{{ detail.label }}</dt>
            <dd>{{ detail.value }}</dd>
          </div>
        </dl>
      </section>

      <section class="dashboard-card profile-security-card" aria-labelledby="profile-security-heading">
        <header class="profile-section-header">
          <div>
            <h2 id="profile-security-heading" class="section-title">Account security</h2>
            <p class="section-caption">Recent security settings and account activity.</p>
          </div>
          <span class="profile-section-icon profile-security-icon" aria-hidden="true"><i class="bi bi-shield-lock"></i></span>
        </header>
        <ul class="profile-security-list">
          <li v-for="item in accountSecurity" :key="item.label">
            <span class="profile-security-item-icon" aria-hidden="true"><i class="bi" :class="item.icon"></i></span>
            <span class="profile-security-copy">
              <strong>{{ item.label }}</strong>
              <small>{{ item.value }}</small>
            </span>
            <span v-if="item.isEnabled" class="profile-security-enabled">On</span>
          </li>
        </ul>
        <RouterLink class="profile-notifications-link" to="/notifications">
          Review notifications
          <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </RouterLink>
      </section>
    </div>
  </div>

  <ToastAlert
    :show="toastVisible"
    :message="toastMessage"
    @close="toastVisible = false"
  />
</template>
