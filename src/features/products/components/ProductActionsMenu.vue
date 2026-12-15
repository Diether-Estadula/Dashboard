<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'

const props = defineProps<{
  productName: string
}>()
const emit = defineEmits<{
  view: []
  edit: []
  delete: []
}>()

const menuId = useId()
const isOpen = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLDivElement | null>(null)
const menuPosition = ref({ top: 0, left: 0 })

const closeMenu = () => {
  isOpen.value = false
}

const selectAction = (action: 'view' | 'edit' | 'delete') => {
  closeMenu()
  trigger.value?.focus({ preventScroll: true })
  if (action === 'view') {
    emit('view')
  } else if (action === 'edit') {
    emit('edit')
  } else {
    emit('delete')
  }
}

const toggleMenu = async () => {
  if (isOpen.value) {
    closeMenu()
    return
  }

  const triggerElement = trigger.value
  if (!triggerElement) return

  const triggerRect = triggerElement.getBoundingClientRect()
  const menuWidth = 176
  const viewportPadding = 8
  menuPosition.value = {
    top: triggerRect.bottom + 4,
    left: Math.max(
      viewportPadding,
      Math.min(
        triggerRect.right - menuWidth,
        window.innerWidth - menuWidth - viewportPadding,
      ),
    ),
  }
  isOpen.value = true

  await nextTick()

  const menuElement = menu.value
  if (!menuElement) return

  const menuHeight = menuElement.getBoundingClientRect().height
  if (menuPosition.value.top + menuHeight > window.innerHeight - viewportPadding) {
    menuPosition.value.top = Math.max(
      viewportPadding,
      triggerRect.top - menuHeight - 4,
    )
  }
  menuElement.querySelector('button')?.focus({ preventScroll: true })
}

const handleOutsidePointerDown = (event: PointerEvent) => {
  const target = event.target
  if (
    target instanceof Node
    && !menu.value?.contains(target)
    && !trigger.value?.contains(target)
  ) {
    closeMenu()
  }
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) {
    closeMenu()
    trigger.value?.focus()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsidePointerDown)
  document.addEventListener('keydown', handleKeyDown)
  window.addEventListener('resize', closeMenu)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointerDown)
  document.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('resize', closeMenu)
})
</script>

<template>
  <span class="product-actions">
    <button
      ref="trigger"
      type="button"
      class="product-actions-trigger"
      :aria-label="`Show actions for ${props.productName}`"
      :aria-expanded="isOpen"
      :aria-controls="menuId"
      @click.stop="toggleMenu"
    >
      <i class="bi bi-three-dots-vertical" aria-hidden="true"></i>
    </button>
    <Teleport to="body">
      <div
        v-if="isOpen"
        :id="menuId"
        ref="menu"
        class="product-actions-menu"
        role="group"
        :aria-label="`Actions for ${props.productName}`"
        :style="{ top: `${menuPosition.top}px`, left: `${menuPosition.left}px` }"
      >
        <button type="button" @click="selectAction('view')">
          <i class="bi bi-eye" aria-hidden="true"></i>
          View
        </button>
        <button type="button" @click="selectAction('edit')">
          <i class="bi bi-pencil" aria-hidden="true"></i>
          Edit
        </button>
        <button type="button" class="product-actions-delete" @click="selectAction('delete')">
          <i class="bi bi-trash3" aria-hidden="true"></i>
          Delete
        </button>
      </div>
    </Teleport>
  </span>
</template>
