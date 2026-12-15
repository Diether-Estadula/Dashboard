<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  src?: string | null
  large?: boolean
}>(), {
  large: false,
})

const defaultAvatar = '/images/avatars/default-user.svg'
const hasLoadError = ref(false)
const imageSource = computed(() => !props.src || hasLoadError.value ? defaultAvatar : props.src)

watch(() => props.src, () => {
  hasLoadError.value = false
})

const handleImageError = () => {
  if (imageSource.value !== defaultAvatar) {
    hasLoadError.value = true
  }
}
</script>

<template>
  <img
    class="user-avatar"
    :class="{ 'user-avatar-large': large }"
    :src="imageSource"
    alt=""
    aria-hidden="true"
    @error="handleImageError"
  />
</template>
