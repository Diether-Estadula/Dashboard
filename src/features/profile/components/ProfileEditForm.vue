<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { AccountProfile, EditableProfileDetails } from '../data/profile'

const props = defineProps<{
  profile: AccountProfile
}>()
const emit = defineEmits<{
  cancel: []
  save: [details: EditableProfileDetails]
}>()

const form = ref<EditableProfileDetails>({
  name: props.profile.name,
  phone: props.profile.phone.replace(/^\+63/, '').replace(/\D/g, '').slice(0, 10),
  address: props.profile.address,
  position: props.profile.position,
  employeeId: props.profile.employeeId,
})
const touched = reactive({
  name: false,
  phone: false,
  address: false,
  position: false,
  employeeId: false,
})

const fieldErrors = computed(() => {
  const phone = form.value.phone.trim()

  return {
    name: form.value.name.trim() ? '' : 'Enter your full name.',
    phone: !phone
      ? 'Enter a phone number.'
      : !/^9\d{9}$/.test(phone)
        ? 'Enter 10 digits starting with 9.'
        : '',
    address: form.value.address.trim() ? '' : 'Enter an address.',
    position: form.value.position.trim() ? '' : 'Enter a position.',
    employeeId: form.value.employeeId.trim() ? '' : 'Enter an employee ID.',
  }
})

const canSubmit = computed(() => Object.values(fieldErrors.value).every((error) => !error))
const validationMessage = computed(() => {
  const errors = Object.values(fieldErrors.value).filter(Boolean)
  return errors.length ? `Complete the form before saving: ${errors.join(' ')}` : ''
})

const submit = () => {
  if (!canSubmit.value) return

  emit('save', {
    name: form.value.name.trim(),
    phone: `+63${form.value.phone}`,
    address: form.value.address.trim(),
    position: form.value.position.trim(),
    employeeId: form.value.employeeId.trim(),
  })
}
</script>

<template>
  <form class="profile-edit-form" @submit.prevent="submit">
    <p v-if="validationMessage" class="profile-edit-validation-summary" role="status" aria-live="polite">
      <i class="bi bi-info-circle-fill" aria-hidden="true"></i>
      {{ validationMessage }}
    </p>

    <div class="profile-edit-grid">
      <label class="profile-edit-field">
        <span>Name <b aria-hidden="true">*</b></span>
        <input
          v-model.trim="form.name"
          type="text"
          name="name"
          autocomplete="name"
          required
          :aria-invalid="touched.name && Boolean(fieldErrors.name)"
          :aria-describedby="touched.name && fieldErrors.name ? 'profile-name-error' : undefined"
          @blur="touched.name = true"
        />
        <small v-if="touched.name && fieldErrors.name" id="profile-name-error" class="profile-edit-field-error" aria-live="polite">
          {{ fieldErrors.name }}
        </small>
      </label>

      <label class="profile-edit-field">
        <span>Phone number <b aria-hidden="true">*</b></span>
        <span class="profile-edit-phone-control">
          <span class="profile-edit-phone-prefix" aria-hidden="true">+63</span>
          <input
            v-model.trim="form.phone"
            type="tel"
            name="phone"
            autocomplete="tel-national"
            inputmode="numeric"
            pattern="[0-9]{10}"
            maxlength="10"
            placeholder="9XXXXXXXXX"
            required
            :aria-invalid="touched.phone && Boolean(fieldErrors.phone)"
            :aria-describedby="touched.phone && fieldErrors.phone ? 'profile-phone-error' : undefined"
            @blur="touched.phone = true"
          />
        </span>
        <small v-if="touched.phone && fieldErrors.phone" id="profile-phone-error" class="profile-edit-field-error" aria-live="polite">
          {{ fieldErrors.phone }}
        </small>
      </label>

      <label class="profile-edit-field">
        <span>Address <b aria-hidden="true">*</b></span>
        <input
          v-model.trim="form.address"
          type="text"
          name="address"
          autocomplete="street-address"
          required
          :aria-invalid="touched.address && Boolean(fieldErrors.address)"
          :aria-describedby="touched.address && fieldErrors.address ? 'profile-address-error' : undefined"
          @blur="touched.address = true"
        />
        <small v-if="touched.address && fieldErrors.address" id="profile-address-error" class="profile-edit-field-error" aria-live="polite">
          {{ fieldErrors.address }}
        </small>
      </label>

      <label class="profile-edit-field">
        <span>Position <b aria-hidden="true">*</b></span>
        <input
          v-model.trim="form.position"
          type="text"
          name="position"
          autocomplete="organization-title"
          required
          :aria-invalid="touched.position && Boolean(fieldErrors.position)"
          :aria-describedby="touched.position && fieldErrors.position ? 'profile-position-error' : undefined"
          @blur="touched.position = true"
        />
        <small v-if="touched.position && fieldErrors.position" id="profile-position-error" class="profile-edit-field-error" aria-live="polite">
          {{ fieldErrors.position }}
        </small>
      </label>

      <label class="profile-edit-field">
        <span>Employee ID <b aria-hidden="true">*</b></span>
        <input
          v-model.trim="form.employeeId"
          type="text"
          name="employeeId"
          required
          :aria-invalid="touched.employeeId && Boolean(fieldErrors.employeeId)"
          :aria-describedby="touched.employeeId && fieldErrors.employeeId ? 'profile-employee-id-error' : undefined"
          @blur="touched.employeeId = true"
        />
        <small v-if="touched.employeeId && fieldErrors.employeeId" id="profile-employee-id-error" class="profile-edit-field-error" aria-live="polite">
          {{ fieldErrors.employeeId }}
        </small>
      </label>

      <label class="profile-edit-field">
        <span>Email</span>
        <input :value="props.profile.email" type="email" name="email" autocomplete="email" disabled />
      </label>
    </div>

    <footer class="profile-edit-actions">
      <button type="button" class="profile-edit-button profile-edit-button-secondary" @click="emit('cancel')">
        Cancel
      </button>
      <button type="submit" class="profile-edit-button profile-edit-button-primary" :disabled="!canSubmit">
        <i class="bi bi-check2" aria-hidden="true"></i>
        Save details
      </button>
    </footer>
  </form>
</template>
