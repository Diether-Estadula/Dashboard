<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = defineProps<{
  show: boolean
  message: string
}>()

const emit = defineEmits<{
  close: []
}>()

let timeoutId: number | undefined

watch(
  () => [props.show, props.message] as const,
  ([isVisible]) => {
    window.clearTimeout(timeoutId)
    if (isVisible) {
      timeoutId = window.setTimeout(() => emit('close'), 3500)
    }
  },
)

onBeforeUnmount(() => window.clearTimeout(timeoutId))
</script>

<template>
  <Teleport to="body">
    <Transition name="toast-alert-transition">
      <div v-if="show" class="toast-alert" role="status" aria-live="polite" aria-atomic="true">
        <i class="bi bi-check-circle-fill toast-alert-icon" aria-hidden="true"></i>
        <div class="toast-alert-copy">
          <strong>Success</strong>
          <p>{{ message }}</p>
        </div>
        <button type="button" aria-label="Dismiss notification" @click="emit('close')">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>
