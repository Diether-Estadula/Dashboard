<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import DropdownSelect, { type DropdownSelectOption } from '../../../components/global/DropdownSelect.vue'
import UserAvatar from '../../../components/global/UserAvatar.vue'
import type {
  ManagedUser,
  UserAccountFormValues,
  UserDialogMode,
  UserRole,
} from '../types/managed-user'

const props = withDefaults(defineProps<{
  open: boolean
  mode: UserDialogMode
  user: ManagedUser | null
  existingEmails?: readonly string[]
}>(), {
  existingEmails: () => [],
})
const emit = defineEmits<{
  close: []
  save: [values: UserAccountFormValues]
  edit: []
  delete: []
}>()

const roleOptions: DropdownSelectOption<UserRole>[] = [
  { value: 'Administrator', label: 'Administrator' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
]
const emptyForm = (): UserAccountFormValues => ({
  name: '',
  email: '',
  role: 'Viewer',
  department: '',
})
const form = ref<UserAccountFormValues>(emptyForm())
const touched = reactive({
  name: false,
  email: false,
  department: false,
})
const dialog = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const cancelButton = ref<HTMLButtonElement | null>(null)
let previousFocus: HTMLElement | null = null
let previousBodyOverflow = ''

const isFormMode = computed(() => props.mode === 'create' || props.mode === 'edit')
const title = computed(() => ({
  create: 'Create user account',
  view: 'User details',
  edit: 'Edit user account',
  delete: 'Delete user account?',
})[props.mode])
const description = computed(() => ({
  create: 'Add a team member and choose their access role.',
  view: 'Review this user’s account and access details.',
  edit: 'Update the user’s profile and access role.',
  delete: 'This action permanently removes the account.',
})[props.mode])
const fieldErrors = computed(() => {
  const email = form.value.email.trim().toLowerCase()
  const currentEmail = props.user?.email.toLowerCase()
  const duplicateEmail = email !== currentEmail
    && props.existingEmails.some((existingEmail) => existingEmail.toLowerCase() === email)

  return {
    name: form.value.name.trim() ? '' : 'Enter the user’s full name.',
    email: !email
      ? 'Enter an email address.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? 'Enter a valid email address.'
        : duplicateEmail
          ? 'An account already uses this email address.'
          : '',
    department: form.value.department.trim() ? '' : 'Enter a department.',
  }
})
const canSubmit = computed(() => Object.values(fieldErrors.value).every((error) => !error))
const validationMessage = computed(() => {
  const errors = Object.values(fieldErrors.value).filter(Boolean)
  return errors.length ? `Complete the form before saving: ${errors.join(' ')}` : ''
})

const populateForm = () => {
  touched.name = false
  touched.email = false
  touched.department = false
  form.value = props.mode === 'edit' && props.user
    ? {
        name: props.user.name,
        email: props.user.email,
        role: props.user.role,
        department: props.user.department,
      }
    : emptyForm()
}

const close = () => emit('close')

const submit = () => {
  if (!canSubmit.value) return

  emit('save', {
    name: form.value.name.trim(),
    email: form.value.email.trim().toLowerCase(),
    role: form.value.role,
    department: form.value.department.trim(),
  })
  close()
}

const confirmDelete = () => {
  if (props.mode !== 'delete' || !props.user) return

  emit('delete')
  close()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.defaultPrevented) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key !== 'Tab' || !dialog.value) return

  const focusableElements = Array.from(dialog.value.querySelectorAll<HTMLElement>(
    'button:not(:disabled), input:not(:disabled), [role="combobox"]',
  ))
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault()
    lastElement?.focus()
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault()
    firstElement?.focus()
  }
}

const focusForMode = () => {
  if (props.mode === 'delete') {
    cancelButton.value?.focus()
  } else if (isFormMode.value) {
    dialog.value?.querySelector<HTMLInputElement>('input')?.focus()
  } else {
    closeButton.value?.focus()
  }
}

watch(
  () => [props.mode, props.user] as const,
  async () => {
    if (!props.open) return

    populateForm()
    await nextTick()
    focusForMode()
  },
)

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      populateForm()
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleKeydown)
      await nextTick()
      focusForMode()
      return
    }

    document.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = previousBodyOverflow
    previousFocus?.focus()
    previousFocus = null
  },
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = previousBodyOverflow
})
</script>

<template>
  <Teleport to="body">
    <Transition name="user-modal-transition">
      <div v-if="open" class="user-modal-backdrop" @click.self="close">
        <section
          ref="dialog"
          class="user-modal"
          :class="{ 'user-modal-delete': mode === 'delete' }"
          :role="mode === 'delete' ? 'alertdialog' : 'dialog'"
          aria-modal="true"
          aria-labelledby="user-modal-title"
          aria-describedby="user-modal-description"
        >
          <header class="user-modal-header">
            <div class="user-modal-heading">
              <span class="user-modal-icon" :class="{ 'user-modal-icon-danger': mode === 'delete' }" aria-hidden="true">
                <i class="bi" :class="mode === 'delete' ? 'bi-trash3' : mode === 'view' ? 'bi-person-vcard' : 'bi-person-plus'"></i>
              </span>
              <div>
                <h2 id="user-modal-title">{{ title }}</h2>
                <p id="user-modal-description">{{ description }}</p>
              </div>
            </div>
            <button
              ref="closeButton"
              type="button"
              class="user-modal-close"
              aria-label="Close dialog"
              @click="close"
            >
              <i class="bi bi-x-lg" aria-hidden="true"></i>
            </button>
          </header>

          <form v-if="isFormMode" class="user-modal-content" @submit.prevent="submit">
            <p v-if="validationMessage" class="user-form-validation-summary" role="status" aria-live="polite">
              <i class="bi bi-info-circle-fill" aria-hidden="true"></i>
              {{ validationMessage }}
            </p>
            <div class="user-form-grid">
              <label class="user-form-field">
                <span>Full name <b aria-hidden="true">*</b></span>
                <input
                  v-model.trim="form.name"
                  type="text"
                  name="name"
                  autocomplete="name"
                  required
                  :aria-invalid="touched.name && Boolean(fieldErrors.name)"
                  :aria-describedby="touched.name && fieldErrors.name ? 'user-name-error' : undefined"
                  @blur="touched.name = true"
                />
                <small v-if="touched.name && fieldErrors.name" id="user-name-error" class="user-form-field-error" aria-live="polite">
                  {{ fieldErrors.name }}
                </small>
              </label>
              <label class="user-form-field">
                <span>Email address <b aria-hidden="true">*</b></span>
                <input
                  v-model.trim="form.email"
                  type="email"
                  name="email"
                  autocomplete="email"
                  required
                  :aria-invalid="touched.email && Boolean(fieldErrors.email)"
                  :aria-describedby="touched.email && fieldErrors.email ? 'user-email-error' : undefined"
                  @blur="touched.email = true"
                />
                <small v-if="touched.email && fieldErrors.email" id="user-email-error" class="user-form-field-error" aria-live="polite">
                  {{ fieldErrors.email }}
                </small>
              </label>
              <div class="user-form-field">
                <span>Role <b aria-hidden="true">*</b></span>
                <DropdownSelect v-model="form.role" label="User role" :options="roleOptions" />
              </div>
              <label class="user-form-field">
                <span>Department <b aria-hidden="true">*</b></span>
                <input
                  v-model.trim="form.department"
                  type="text"
                  name="department"
                  autocomplete="organization"
                  required
                  :aria-invalid="touched.department && Boolean(fieldErrors.department)"
                  :aria-describedby="touched.department && fieldErrors.department ? 'user-department-error' : undefined"
                  @blur="touched.department = true"
                />
                <small v-if="touched.department && fieldErrors.department" id="user-department-error" class="user-form-field-error" aria-live="polite">
                  {{ fieldErrors.department }}
                </small>
              </label>
            </div>
            <footer class="user-modal-footer">
              <button type="button" class="user-modal-button user-modal-button-secondary" @click="close">
                Cancel
              </button>
              <button type="submit" class="user-modal-button user-modal-button-primary" :disabled="!canSubmit">
                {{ mode === 'create' ? 'Create account' : 'Save changes' }}
              </button>
            </footer>
          </form>

          <div v-else-if="mode === 'view' && user" class="user-modal-content">
            <div class="user-detail-summary">
              <UserAvatar :src="user.avatarUrl" large />
              <div>
                <strong>{{ user.name }}</strong>
                <span>{{ user.role }}</span>
              </div>
            </div>
            <dl class="user-detail-grid">
              <div><dt>Email address</dt><dd>{{ user.email }}</dd></div>
              <div><dt>Department</dt><dd>{{ user.department }}</dd></div>
              <div><dt>Account ID</dt><dd>{{ user.id }}</dd></div>
              <div><dt>Date added</dt><dd>{{ user.joined }}</dd></div>
              <div>
                <dt>Account status</dt>
                <dd><span class="user-status-badge" :class="`user-status-${user.status.toLowerCase()}`">{{ user.status }}</span></dd>
              </div>
            </dl>
            <footer class="user-modal-footer">
              <button type="button" class="user-modal-button user-modal-button-secondary" @click="close">
                Close
              </button>
              <button type="button" class="user-modal-button user-modal-button-primary" @click="emit('edit')">
                <i class="bi bi-pencil" aria-hidden="true"></i>
                Edit account
              </button>
            </footer>
          </div>

          <div v-else-if="mode === 'delete' && user" class="user-modal-content">
            <div class="user-delete-message">
              <p>Permanently delete <strong>{{ user.name }}</strong> and their account?</p>
              <div class="user-delete-notice">
                <i class="bi bi-info-circle" aria-hidden="true"></i>
                <p>This cannot be undone. To keep the account in the directory, deactivate it instead.</p>
              </div>
            </div>
            <footer class="user-modal-footer">
              <button ref="cancelButton" type="button" class="user-modal-button user-modal-button-secondary" @click="close">
                Cancel
              </button>
              <button type="button" class="user-modal-button user-modal-button-danger" @click="confirmDelete">
                Delete account
              </button>
            </footer>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>
