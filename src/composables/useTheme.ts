import { ref, computed, watch } from 'vue'

export type ThemeType = 'light' | 'dark' | 'eye' | 'eyeGreen'

export interface ThemeOption {
  value: ThemeType
  label: string
  dotColor: string
}

const STORAGE_KEY = 'app:theme'

export const themeOptions: ThemeOption[] = [
  { value: 'light', label: '默认', dotColor: '#ffffff' },
  { value: 'dark', label: '夜间', dotColor: '#141414' },
  { value: 'eye', label: '护眼', dotColor: '#f7f1de' },
  { value: 'eyeGreen', label: '护眼绿', dotColor: '#c7edcc' },
]

function isThemeType (value: unknown): value is ThemeType {
  return themeOptions.some(option => option.value === value)
}

function readStoredTheme (): ThemeType {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isThemeType(stored)) return stored
  } catch {
    // 存储不可用时退回默认主题。
  }
  return 'light'
}

const currentTheme = ref<ThemeType>(readStoredTheme())

function applyTheme (theme: ThemeType) {
  // 始终写入 data-theme（含 light）：否则 base.css 的 prefers-color-scheme: dark
  // 媒体查询会在系统深色模式下把 body 染成深色，与浅色主题的应用配色冲突。
  document.documentElement.setAttribute('data-theme', theme)
}

watch(currentTheme, (theme) => {
  applyTheme(theme)
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // 存储不可用时仅保留当前会话内的主题。
  }
}, { immediate: true })

export function useTheme () {
  const currentThemeOption = computed(() => {
    return themeOptions.find(option => option.value === currentTheme.value) || themeOptions[0]
  })

  function setTheme (theme: ThemeType) {
    currentTheme.value = theme
  }

  return {
    currentTheme,
    currentThemeOption,
    themeOptions,
    setTheme,
  }
}
