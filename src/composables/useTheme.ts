import { ref } from 'vue'

export type Theme = 'light' | 'dark'

const storageKey = 'northstar-theme'
const storedTheme = window.localStorage.getItem(storageKey)
const theme = ref<Theme>(
  storedTheme === 'light' || storedTheme === 'dark'
    ? storedTheme
    : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
)

const applyTheme = (value: Theme) => {
  document.documentElement.dataset.theme = value
  document.documentElement.style.colorScheme = value
}

export const initializeTheme = () => applyTheme(theme.value)

export const useTheme = () => {
  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    window.localStorage.setItem(storageKey, theme.value)
    applyTheme(theme.value)
  }

  return { theme, toggleTheme }
}
