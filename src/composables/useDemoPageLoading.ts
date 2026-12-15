import { onBeforeUnmount, onMounted, ref } from 'vue'

export const useDemoPageLoading = () => {
  const isLoading = ref(true)
  let loadTimer: number | undefined

  onMounted(() => {
    // Keep the skeleton visible briefly while static demo content initializes.
    loadTimer = window.setTimeout(() => {
      isLoading.value = false
    }, 550)
  })

  onBeforeUnmount(() => {
    if (loadTimer !== undefined) {
      window.clearTimeout(loadTimer)
    }
  })

  return isLoading
}
