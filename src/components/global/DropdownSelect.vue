<script setup lang="ts" generic="TValue extends string | number">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'

export type DropdownSelectOption<T extends string | number> = {
  label: string
  value: T
}

const props = withDefaults(defineProps<{
  modelValue: TValue
  options: readonly DropdownSelectOption<TValue>[]
  label: string
  variant?: 'default' | 'compact'
}>(), {
  variant: 'default',
})

const emit = defineEmits<{
  'update:modelValue': [value: TValue]
}>()

const root = ref<HTMLDivElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLDivElement | null>(null)
const optionButtons = ref<HTMLButtonElement[]>([])
const isOpen = ref(false)
const menuPosition = ref({ top: 0, left: 0, minWidth: 126, maxHeight: 240 })
const menuId = `dropdown-select-${useId()}`
let scrollbarInteractionTimeout: number | undefined
let preservingAfterScrollbarInteraction = false

const selectedOption = () => props.options.find((option) => option.value === props.modelValue)

const focusOption = (index: number) => {
  const optionCount = props.options.length
  if (optionCount === 0) return

  const wrappedIndex = (index + optionCount) % optionCount
  optionButtons.value[wrappedIndex]?.focus({ preventScroll: true })
}

const positionMenu = () => {
  const rootElement = root.value
  const menuElement = menu.value
  if (!rootElement || !menuElement) return

  const rootRect = rootElement.getBoundingClientRect()
  const menuRect = menuElement.getBoundingClientRect()
  const menuWidth = Math.max(menuRect.width, rootRect.width)
  const menuHeight = Math.min(menuElement.scrollHeight, 240)
  const gap = 6
  const viewportPadding = 8
  const spaceAbove = rootRect.top - gap - viewportPadding
  const spaceBelow = window.innerHeight - rootRect.bottom - gap - viewportPadding
  const opensAbove = spaceBelow < menuHeight && spaceAbove > spaceBelow
  const availableSpace = Math.max(34, Math.min(240, opensAbove ? spaceAbove : spaceBelow))
  const visibleMenuHeight = Math.min(menuHeight, availableSpace)
  const maxLeft = Math.max(viewportPadding, window.innerWidth - menuWidth - viewportPadding)
  const requestedTop = opensAbove
    ? rootRect.top - visibleMenuHeight - gap
    : rootRect.bottom + gap
  const maxTop = Math.max(viewportPadding, window.innerHeight - visibleMenuHeight - viewportPadding)

  menuPosition.value = {
    top: Math.max(viewportPadding, Math.min(requestedTop, maxTop)),
    left: Math.max(viewportPadding, Math.min(rootRect.left, maxLeft)),
    minWidth: rootRect.width,
    maxHeight: availableSpace,
  }
}

const openDropdown = async () => {
  if (props.options.length === 0) return

  isOpen.value = true
  await nextTick()

  positionMenu()
  await nextTick()
  const selectedIndex = props.options.findIndex((option) => option.value === props.modelValue)
  focusOption(selectedIndex < 0 ? 0 : selectedIndex)
}

const closeDropdown = (restoreFocus = false) => {
  isOpen.value = false
  if (restoreFocus) {
    trigger.value?.focus()
  }
}

const toggleDropdown = () => {
  if (isOpen.value) {
    closeDropdown()
    return
  }

  void openDropdown()
}

const selectOption = (option: DropdownSelectOption<TValue>) => {
  emit('update:modelValue', option.value)
  closeDropdown(true)
}

const setOptionButton = (element: unknown, index: number) => {
  if (element instanceof HTMLButtonElement) {
    optionButtons.value[index] = element
  }
}

const handleTriggerKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    void openDropdown()
  }
}

const handleOptionKeydown = (event: KeyboardEvent, index: number) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    focusOption(index + 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    focusOption(index - 1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    focusOption(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    focusOption(props.options.length - 1)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    closeDropdown(true)
  } else if (event.key === 'Tab') {
    event.preventDefault()
    closeDropdown(true)
  }
}

const pointerHitsAncestorScrollbar = (event: PointerEvent) => {
  // Scrollbar presses target their scroll container rather than a scrollbar element.
  let ancestor = root.value?.parentElement ?? null
  while (ancestor) {
    const style = window.getComputedStyle(ancestor)
    const rect = ancestor.getBoundingClientRect()
    const borderWidth = Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.borderRightWidth)
    const borderHeight = Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth)
    const verticalScrollbarWidth = ancestor.offsetWidth - ancestor.clientWidth - borderWidth
    const horizontalScrollbarHeight = ancestor.offsetHeight - ancestor.clientHeight - borderHeight
    const hasVerticalScrollbar = ancestor.scrollHeight > ancestor.clientHeight
      && (style.overflowY === 'auto' || style.overflowY === 'scroll')
    const hasHorizontalScrollbar = ancestor.scrollWidth > ancestor.clientWidth
      && (style.overflowX === 'auto' || style.overflowX === 'scroll')

    if (
      hasVerticalScrollbar
      && verticalScrollbarWidth > 0
      && event.clientX >= rect.right - verticalScrollbarWidth
      && event.clientX <= rect.right
      && event.clientY >= rect.top
      && event.clientY <= rect.bottom
    ) {
      return true
    }

    if (
      hasHorizontalScrollbar
      && horizontalScrollbarHeight > 0
      && event.clientY >= rect.bottom - horizontalScrollbarHeight
      && event.clientY <= rect.bottom
      && event.clientX >= rect.left
      && event.clientX <= rect.right
    ) {
      return true
    }

    ancestor = ancestor.parentElement
  }

  return false
}

const handleOutsidePointerDown = (event: PointerEvent) => {
  if (
    root.value
    && event.target instanceof Node
    && !root.value.contains(event.target)
    && !menu.value?.contains(event.target)
  ) {
    if (pointerHitsAncestorScrollbar(event)) {
      preservingAfterScrollbarInteraction = true
      window.clearTimeout(scrollbarInteractionTimeout)
      return
    }

    closeDropdown()
  }
}

const handleScrollbarPointerUp = () => {
  if (!preservingAfterScrollbarInteraction) return

  window.clearTimeout(scrollbarInteractionTimeout)
  scrollbarInteractionTimeout = window.setTimeout(() => {
    preservingAfterScrollbarInteraction = false
  }, 500)
}

const isDropdownVisible = () => {
  const rootElement = root.value
  if (!rootElement) return false

  const rootRect = rootElement.getBoundingClientRect()
  if (rootRect.bottom <= 0 || rootRect.top >= window.innerHeight) return false

  let ancestor = rootElement.parentElement
  while (ancestor) {
    const style = window.getComputedStyle(ancestor)
    const rect = ancestor.getBoundingClientRect()
    const clipsVertically = style.overflowY !== 'visible'
      && (rootRect.bottom <= rect.top || rootRect.top >= rect.bottom)
    const clipsHorizontally = style.overflowX !== 'visible'
      && (rootRect.right <= rect.left || rootRect.left >= rect.right)

    if (clipsVertically || clipsHorizontally) return false
    ancestor = ancestor.parentElement
  }

  return true
}

const handleScroll = () => {
  if (!isOpen.value) return

  if (!isDropdownVisible() && !preservingAfterScrollbarInteraction) {
    closeDropdown()
    return
  }

  positionMenu()
}

const closeOnResize = () => closeDropdown()

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsidePointerDown)
  document.addEventListener('pointerup', handleScrollbarPointerUp)
  window.addEventListener('scroll', handleScroll, true)
  window.addEventListener('resize', closeOnResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointerDown)
  document.removeEventListener('pointerup', handleScrollbarPointerUp)
  window.removeEventListener('scroll', handleScroll, true)
  window.removeEventListener('resize', closeOnResize)
  window.clearTimeout(scrollbarInteractionTimeout)
})
</script>

<template>
  <div
    ref="root"
    class="dropdown-select"
    :class="{ 'dropdown-select-compact': variant === 'compact' }"
  >
    <button
      ref="trigger"
      type="button"
      class="dropdown-select-trigger"
      role="combobox"
      aria-haspopup="listbox"
      :aria-label="label"
      :aria-controls="menuId"
      :aria-expanded="isOpen"
      @click="toggleDropdown"
      @keydown="handleTriggerKeydown"
    >
      <span>{{ selectedOption()?.label ?? String(modelValue) }}</span>
      <i class="bi bi-chevron-down" aria-hidden="true"></i>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        :id="menuId"
        ref="menu"
        class="dropdown-select-menu"
        :style="{
          top: `${menuPosition.top}px`,
          left: `${menuPosition.left}px`,
          minWidth: `${menuPosition.minWidth}px`,
          maxHeight: `${menuPosition.maxHeight}px`,
        }"
        role="listbox"
        :aria-label="label"
      >
        <button
          v-for="(option, index) in options"
          :key="String(option.value)"
          :ref="(element) => setOptionButton(element, index)"
          type="button"
          class="dropdown-select-option"
          role="option"
          :aria-selected="option.value === modelValue"
          tabindex="-1"
          @click="selectOption(option)"
          @keydown="handleOptionKeydown($event, index)"
        >
          <span>{{ option.label }}</span>
          <i
            v-if="option.value === modelValue"
            class="bi bi-check2"
            aria-hidden="true"
          ></i>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.dropdown-select {
  position: relative;
  min-width: 126px;
}

.dropdown-select-trigger {
  display: flex;
  width: 100%;
  min-width: 0;
  height: 36px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 11px;
  border: 1px solid #e3e4ed;
  border-radius: 8px;
  color: #55576c;
  background: #fff;
  font-size: 10px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.dropdown-select-trigger > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-select-trigger > .bi {
  flex: 0 0 auto;
  color: #858798;
  font-size: 9px;
  transition: transform 0.15s ease;
}

.dropdown-select-trigger[aria-expanded='true'] > .bi {
  transform: rotate(180deg);
}

.dropdown-select-trigger:hover,
.dropdown-select-trigger[aria-expanded='true'] {
  border-color: #cbc9e5;
  background: #fcfbff;
}

.dropdown-select-trigger:focus-visible {
  border-color: var(--color-primary);
  outline: 0;
  box-shadow: 0 0 0 3px rgb(101 88 232 / 12%);
}

.dropdown-select-compact {
  min-width: 72px;
  width: 72px;
  flex: 0 0 72px;
}

.dropdown-select-compact .dropdown-select-trigger {
  height: 34px;
  padding: 0 9px;
  font-size: 11px;
  font-weight: 600;
}

.dropdown-select-menu {
  position: fixed;
  z-index: 1250;
  width: max-content;
  max-width: min(280px, calc(100vw - 24px));
  max-height: 240px;
  padding: 5px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 14px 32px rgb(34 36 58 / 16%);
}

.dropdown-select-option {
  display: flex;
  width: 100%;
  min-height: 34px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 9px;
  border: 0;
  border-radius: 7px;
  color: var(--color-text-body);
  background: transparent;
  font: inherit;
  font-size: 10px;
  text-align: left;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;
}

.dropdown-select-option:hover,
.dropdown-select-option:focus-visible,
.dropdown-select-option[aria-selected='true'] {
  color: var(--color-primary-strong);
  background: var(--color-primary-soft);
  outline: 0;
}

.dropdown-select-option[aria-selected='true'] {
  font-weight: 600;
}

.dropdown-select-option > .bi {
  color: var(--color-primary);
  font-size: 12px;
}
</style>
