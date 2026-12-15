<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  src?: string | null
  alt: string
}>()

const fallbackImage = '/images/product-placeholder.svg'
const imageSource = ref(props.src || fallbackImage)

watch(
  () => props.src,
  (src) => {
    imageSource.value = src || fallbackImage
  },
)

const useFallback = () => {
  if (imageSource.value !== fallbackImage) {
    imageSource.value = fallbackImage
  }
}
</script>

<template>
  <img :src="imageSource" :alt="alt" @error="useFallback" />
</template>
