import { ref } from 'vue'
import { getLocale, setLocale, type SupportedLocale } from '@nao-todo/shared/locales'

export type ThemePreference = 'light' | 'dark' | 'system'

const THEME_KEY = 'NAO_UI_THEME'
const LOCALE_KEY = 'NAO_UI_LOCALE'

const readTheme = (): ThemePreference => {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
}

const readLocale = (): SupportedLocale => {
    const value = localStorage.getItem(LOCALE_KEY)
    return value === 'en-US' ? 'en-US' : 'zh-CN'
}

export const themePreference = ref<ThemePreference>(readTheme())
export const localePreference = ref<SupportedLocale>(readLocale())

let mediaQuery: MediaQueryList | null = null

const applyTheme = () => {
    const prefersDark = mediaQuery?.matches ?? false
    const dark =
        themePreference.value === 'dark' ||
        (themePreference.value === 'system' && prefersDark)
    document.documentElement.classList.toggle('dark', dark)
}

export const setThemePreference = (value: ThemePreference) => {
    themePreference.value = value
    localStorage.setItem(THEME_KEY, value)
    applyTheme()
}

export const setLocalePreference = (value: SupportedLocale) => {
    localePreference.value = value
    localStorage.setItem(LOCALE_KEY, value)
    setLocale(value)
    document.documentElement.lang = value
}

export const initUiPreferences = () => {
    themePreference.value = readTheme()
    localePreference.value = readLocale()
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', applyTheme)
    applyTheme()
    if (getLocale().value !== localePreference.value) setLocale(localePreference.value)
    document.documentElement.lang = localePreference.value
}
