<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'

const props = defineProps<{
  userName: string
  isActive: boolean
}>()
const emit = defineEmits<{
  view: []
  edit: []
  toggleStatus: []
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

const selectAction = (action: 'view' | 'edit' | 'toggleStatus' | 'delete') => {
  closeMenu()
  trigger.value?.focus({ preventScroll: true })
  if (action === 'view') {
    emit('view')
  } else if (action === 'edit') {
    emit('edit')
  } else if (action === 'toggleStatus') {
    emit('toggleStatus')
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
  const menuWidth = 188
  const viewportPadding = 8
  menuPosition.value = {
    top: triggerRect.bottom + 4,
    left: Math.max(
      viewportPadding,
      Math.min(triggerRect.right - menuWidth, window.innerWidth - menuWidth - viewportPadding),
    ),
  }
  isOpen.value = true

  await nextTick()
  const menuElement = menu.value
  if (!menuElement) return

  const menuHeight = menuElement.getBoundingClientRect().height
  if (menuPosition.value.top + menuHeight > window.innerHeight - viewportPadding) {
    menuPosition.value.top = Math.max(viewportPadding, triggerRect.top - menuHeight - 4)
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
  <span class="user-actions">
    <button
      ref="trigger"
      type="button"
      class="user-actions-trigger"
      :aria-label="`Show actions for ${props.userName}`"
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
        class="user-actions-menu"
        role="group"
        :aria-label="`Actions for ${props.userName}`"
        :style="{ top: `${menuPosition.top}px`, left: `${menuPosition.left}px` }"
      >
        <button type="button" @click="selectAction('view')">
          <i class="bi bi-eye" aria-hidden="true"></i>
          View details
        </button>
        <button type="button" @click="selectAction('edit')">
          <i class="bi bi-pencil" aria-hidden="true"></i>
          Edit account
        </button>
        <button type="button" @click="selectAction('toggleStatus')">
          <i class="bi" :class="props.isActive ? 'bi-person-slash' : 'bi-person-check'" aria-hidden="true"></i>
          {{ props.isActive ? 'Deactivate' : 'Reactivate' }}
        </button>
        <button type="button" class="user-actions-delete" @click="selectAction('delete')">
          <i class="bi bi-trash3" aria-hidden="true"></i>
          Delete account
        </button>
      </div>
    </Teleport>
  </span>
</template>
