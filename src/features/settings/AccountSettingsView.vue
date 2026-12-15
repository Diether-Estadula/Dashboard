<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import ToastAlert from '../../components/global/ToastAlert.vue'
import { profile } from '../profile/data/profile'
import './styles/account-settings-view.css'

const emailForm = reactive({
  currentPassword: '',
  newEmail: '',
})
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
})
const passwordVisibility = reactive({
  emailCurrent: false,
  current: false,
  new: false,
  confirm: false,
})
const emailTouched = reactive({
  newEmail: false,
  currentPassword: false,
})
const passwordTouched = reactive({
  currentPassword: false,
  newPassword: false,
  confirmNewPassword: false,
})
const toastVisible = ref(false)
const toastMessage = ref('')
const emailVerificationRequested = ref(false)
const emailCodeVerified = ref(false)
const verificationCode = ref('')
const verificationError = ref('')
const demoVerificationCode = '123456'

const emailErrors = computed(() => {
  const email = emailForm.newEmail.trim()
  return {
    newEmail: !email
      ? 'Enter your new email address.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? 'Enter a valid email address.'
        : '',
  }
})
const currentPasswordError = computed(() => emailForm.currentPassword.trim()
  ? ''
  : 'Enter your current password.')

const passwordRequirements = computed(() => {
  const password = passwordForm.newPassword
  return [
    { label: 'At least 12 characters', met: [...password].length >= 12 },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One number', met: /\d/.test(password) },
    { label: 'One special character (e.g. @_!)', met: /[^A-Za-z0-9\s]/.test(password) },
  ]
})

const passwordErrors = computed(() => ({
  currentPassword: passwordForm.currentPassword.trim() ? '' : 'Enter your current password.',
  newPassword: !passwordForm.newPassword
    ? 'Enter a new password.'
    : passwordRequirements.value.every((requirement) => requirement.met)
      ? ''
      : 'Meet all of the password requirements.',
  confirmNewPassword: !passwordForm.confirmNewPassword
    ? 'Confirm your new password.'
    : passwordForm.confirmNewPassword !== passwordForm.newPassword
      ? 'Passwords do not match.'
      : '',
}))

const canRequestEmailVerification = computed(() => !emailErrors.value.newEmail)
const canVerifyEmailCode = computed(() => /^\d{6}$/.test(verificationCode.value))
const canSaveEmail = computed(() => emailCodeVerified.value && !emailErrors.value.newEmail && !currentPasswordError.value)
const canSavePassword = computed(() => Object.values(passwordErrors.value).every((error) => !error))

const requestEmailVerification = () => {
  if (!canRequestEmailVerification.value) return

  emailVerificationRequested.value = true
  verificationCode.value = ''
  verificationError.value = ''
  toastMessage.value = `Demo verification code ready for ${emailForm.newEmail.trim()}: ${demoVerificationCode}.`
  toastVisible.value = true
}

const verifyEmailCode = () => {
  if (!emailVerificationRequested.value || !canVerifyEmailCode.value) return
  if (verificationCode.value !== demoVerificationCode) {
    verificationError.value = 'That verification code is incorrect.'
    return
  }

  emailCodeVerified.value = true
  verificationError.value = ''
  toastMessage.value = 'Email verified. Enter your current password to save the change.'
  toastVisible.value = true
}

const resetEmailVerification = () => {
  emailVerificationRequested.value = false
  emailCodeVerified.value = false
  verificationCode.value = ''
  verificationError.value = ''
  emailForm.currentPassword = ''
  emailTouched.currentPassword = false
  passwordVisibility.emailCurrent = false
}

const saveEmail = () => {
  if (!canSaveEmail.value) return

  profile.email = emailForm.newEmail.trim().toLowerCase()
  emailForm.currentPassword = ''
  emailForm.newEmail = ''
  emailTouched.newEmail = false
  emailTouched.currentPassword = false
  resetEmailVerification()
  toastMessage.value = 'Your email address was verified and updated successfully.'
  toastVisible.value = true
}

const savePassword = () => {
  if (!canSavePassword.value) return

  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmNewPassword = ''
  passwordVisibility.current = false
  passwordVisibility.new = false
  passwordVisibility.confirm = false
  passwordTouched.currentPassword = false
  passwordTouched.newPassword = false
  passwordTouched.confirmNewPassword = false
  toastMessage.value = 'Your password was updated successfully.'
  toastVisible.value = true
}
</script>

<template>
  <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
    <div>
      <p class="eyebrow mb-2">ACCOUNT</p>
      <h1 class="page-title mb-1">Account settings</h1>
      <p class="page-subtitle mb-0">Update your sign-in email and password.</p>
    </div>
  </section>

  <div class="account-settings-grid">
    <section class="dashboard-card account-settings-card" aria-labelledby="settings-email-heading">
      <header class="account-settings-card-header">
        <span class="account-settings-card-icon account-settings-icon-blue" aria-hidden="true">
          <i class="bi bi-envelope"></i>
        </span>
        <div>
          <h2 id="settings-email-heading">Change email address</h2>
          <p>Verify the new email before entering your current password.</p>
        </div>
      </header>
      <form
        class="account-settings-form"
        @submit.prevent="
          emailCodeVerified
            ? saveEmail()
            : emailVerificationRequested
              ? verifyEmailCode()
              : requestEmailVerification()
        "
      >
        <p class="account-settings-current-email">
          Current email <strong>{{ profile.email }}</strong>
        </p>
        <div class="account-settings-field">
          <label for="newEmail">New email address</label>
          <span class="account-settings-email-control">
            <input
              v-model.trim="emailForm.newEmail"
              type="email"
              name="newEmail"
              id="newEmail"
              autocomplete="email"
              required
              :disabled="emailVerificationRequested"
              :aria-invalid="emailTouched.newEmail && Boolean(emailErrors.newEmail)"
              :aria-describedby="emailTouched.newEmail && emailErrors.newEmail ? 'new-email-error' : undefined"
              @blur="emailTouched.newEmail = true"
            />
            <button
              v-if="!emailVerificationRequested"
              type="submit"
              class="account-settings-save"
              :disabled="!canRequestEmailVerification"
            >
              Verify
            </button>
          </span>
          <small v-if="emailTouched.newEmail && emailErrors.newEmail" id="new-email-error" class="account-settings-error" aria-live="polite">
            {{ emailErrors.newEmail }}
          </small>
        </div>
        <div v-if="emailVerificationRequested && !emailCodeVerified" class="account-settings-verification">
          <p>
            Enter the verification code for <strong>{{ emailForm.newEmail }}</strong>.
            <span>Demo code: {{ demoVerificationCode }}</span>
          </p>
          <label class="account-settings-field">
            <span>Verification code</span>
            <input
              v-model="verificationCode"
              type="text"
              name="emailVerificationCode"
              inputmode="numeric"
              autocomplete="one-time-code"
              pattern="[0-9]{6}"
              maxlength="6"
              required
              :aria-invalid="Boolean(verificationError)"
              :aria-describedby="verificationError ? 'email-verification-error' : undefined"
              @input="verificationError = ''"
            />
            <small v-if="verificationError" id="email-verification-error" class="account-settings-error" aria-live="polite">
              {{ verificationError }}
            </small>
          </label>
          <div class="account-settings-verification-actions">
            <button type="submit" class="account-settings-save" :disabled="!canVerifyEmailCode">
              Verify
            </button>
            <button type="button" class="account-settings-secondary" @click="resetEmailVerification">
              Change email
            </button>
          </div>
        </div>
        <div v-if="emailCodeVerified" class="account-settings-verification">
          <p>
            <strong>{{ emailForm.newEmail }}</strong>
            <span>Email address verified. Enter your current password to save.</span>
          </p>
          <div class="account-settings-field">
            <label for="emailCurrentPassword">Current password</label>
            <div class="account-settings-password-control">
              <input
                v-model="emailForm.currentPassword"
                :type="passwordVisibility.emailCurrent ? 'text' : 'password'"
                id="emailCurrentPassword"
                name="emailCurrentPassword"
                autocomplete="current-password"
                required
                :aria-invalid="emailTouched.currentPassword && Boolean(currentPasswordError)"
                :aria-describedby="emailTouched.currentPassword && currentPasswordError ? 'email-current-password-error' : undefined"
                @blur="emailTouched.currentPassword = true"
              />
              <button
                type="button"
                class="account-settings-password-toggle"
                :aria-label="passwordVisibility.emailCurrent ? 'Hide email current password' : 'Show email current password'"
                :aria-pressed="passwordVisibility.emailCurrent"
                @click="passwordVisibility.emailCurrent = !passwordVisibility.emailCurrent"
              >
                <i class="bi" :class="passwordVisibility.emailCurrent ? 'bi-eye-slash' : 'bi-eye'" aria-hidden="true"></i>
              </button>
            </div>
            <small v-if="emailTouched.currentPassword && currentPasswordError" id="email-current-password-error" class="account-settings-error" aria-live="polite">
              {{ currentPasswordError }}
            </small>
          </div>
          <div class="account-settings-verification-actions">
            <button type="submit" class="account-settings-save" :disabled="!canSaveEmail">
              Save email
            </button>
            <button type="button" class="account-settings-secondary" @click="resetEmailVerification">
              Change email
            </button>
          </div>
        </div>
      </form>
    </section>

    <section class="dashboard-card account-settings-card" aria-labelledby="settings-password-heading">
      <header class="account-settings-card-header">
        <span class="account-settings-card-icon account-settings-icon-violet" aria-hidden="true">
          <i class="bi bi-lock"></i>
        </span>
        <div>
          <h2 id="settings-password-heading">Change password</h2>
          <p>Enter your current password and confirm a new one.</p>
        </div>
      </header>
      <form class="account-settings-form" @submit.prevent="savePassword">
        <div class="account-settings-field">
          <label for="passwordCurrentPassword">Current password</label>
          <div class="account-settings-password-control">
            <input
              v-model="passwordForm.currentPassword"
              :type="passwordVisibility.current ? 'text' : 'password'"
              id="passwordCurrentPassword"
              name="passwordCurrentPassword"
              autocomplete="current-password"
              required
              :aria-invalid="passwordTouched.currentPassword && Boolean(passwordErrors.currentPassword)"
              :aria-describedby="passwordTouched.currentPassword && passwordErrors.currentPassword ? 'password-current-password-error' : undefined"
              @blur="passwordTouched.currentPassword = true"
            />
            <button
              type="button"
              class="account-settings-password-toggle"
              :aria-label="passwordVisibility.current ? 'Hide current password' : 'Show current password'"
              :aria-pressed="passwordVisibility.current"
              @click="passwordVisibility.current = !passwordVisibility.current"
            >
              <i class="bi" :class="passwordVisibility.current ? 'bi-eye-slash' : 'bi-eye'" aria-hidden="true"></i>
            </button>
          </div>
          <small v-if="passwordTouched.currentPassword && passwordErrors.currentPassword" id="password-current-password-error" class="account-settings-error" aria-live="polite">
            {{ passwordErrors.currentPassword }}
          </small>
        </div>
        <div class="account-settings-field">
          <label for="newPassword">New password</label>
          <div class="account-settings-password-control">
            <input
              v-model="passwordForm.newPassword"
              :type="passwordVisibility.new ? 'text' : 'password'"
              id="newPassword"
              name="newPassword"
              autocomplete="new-password"
              required
              :aria-invalid="passwordTouched.newPassword && Boolean(passwordErrors.newPassword)"
              :aria-describedby="passwordTouched.newPassword && passwordErrors.newPassword ? 'password-requirements new-password-error' : 'password-requirements'"
              @blur="passwordTouched.newPassword = true"
            />
            <button
              type="button"
              class="account-settings-password-toggle"
              :aria-label="passwordVisibility.new ? 'Hide new password' : 'Show new password'"
              :aria-pressed="passwordVisibility.new"
              @click="passwordVisibility.new = !passwordVisibility.new"
            >
              <i class="bi" :class="passwordVisibility.new ? 'bi-eye-slash' : 'bi-eye'" aria-hidden="true"></i>
            </button>
          </div>
          <ul id="password-requirements" class="account-settings-password-requirements" aria-label="Password requirements">
            <li
              v-for="requirement in passwordRequirements"
              :key="requirement.label"
              :class="{ 'account-settings-requirement-met': requirement.met }"
            >
              <i
                class="bi"
                :class="requirement.met ? 'bi-check-circle-fill' : 'bi-x-circle-fill'"
                aria-hidden="true"
              ></i>
              {{ requirement.label }}
            </li>
          </ul>
          <small v-if="passwordTouched.newPassword && passwordErrors.newPassword" id="new-password-error" class="account-settings-error" aria-live="polite">
            {{ passwordErrors.newPassword }}
          </small>
        </div>
        <div class="account-settings-field">
          <label for="confirmNewPassword">Confirm new password</label>
          <div class="account-settings-password-control">
            <input
              v-model="passwordForm.confirmNewPassword"
              :type="passwordVisibility.confirm ? 'text' : 'password'"
              id="confirmNewPassword"
              name="confirmNewPassword"
              autocomplete="new-password"
              required
              :aria-invalid="passwordTouched.confirmNewPassword && Boolean(passwordErrors.confirmNewPassword)"
              :aria-describedby="passwordTouched.confirmNewPassword && passwordErrors.confirmNewPassword ? 'confirm-new-password-error' : undefined"
              @blur="passwordTouched.confirmNewPassword = true"
            />
            <button
              type="button"
              class="account-settings-password-toggle"
              :aria-label="passwordVisibility.confirm ? 'Hide password confirmation' : 'Show password confirmation'"
              :aria-pressed="passwordVisibility.confirm"
              @click="passwordVisibility.confirm = !passwordVisibility.confirm"
            >
              <i class="bi" :class="passwordVisibility.confirm ? 'bi-eye-slash' : 'bi-eye'" aria-hidden="true"></i>
            </button>
          </div>
          <small v-if="passwordTouched.confirmNewPassword && passwordErrors.confirmNewPassword" id="confirm-new-password-error" class="account-settings-error" aria-live="polite">
            {{ passwordErrors.confirmNewPassword }}
          </small>
        </div>
        <button type="submit" class="account-settings-save" :disabled="!canSavePassword">
          Update password
        </button>
      </form>
    </section>
  </div>

  <ToastAlert
    :show="toastVisible"
    :message="toastMessage"
    @close="toastVisible = false"
  />
</template>
