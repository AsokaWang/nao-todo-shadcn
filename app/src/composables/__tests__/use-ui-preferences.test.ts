import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getLocale } from '@nao-todo/shared/locales'

vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined
}))

const load = async () => {
    const mod = await import('@/composables/use-ui-preferences')
    mod.initUiPreferences()
    return mod
}

describe('initUiPreferences', () => {
    beforeEach(() => {
        localStorage.clear()
        document.documentElement.classList.remove('dark')
        document.documentElement.lang = 'zh-CN'
    })

    it('applies persisted dark theme and English locale on startup', async () => {
        localStorage.setItem('NAO_UI_THEME', 'dark')
        localStorage.setItem('NAO_UI_LOCALE', 'en-US')
        await load()
        expect(document.documentElement.classList.contains('dark')).toBe(true)
        expect(document.documentElement.lang).toBe('en-US')
        expect(getLocale().value).toBe('en-US')
    })

    it('re-applies persisted preferences on a simulated refresh', async () => {
        localStorage.setItem('NAO_UI_THEME', 'dark')
        localStorage.setItem('NAO_UI_LOCALE', 'en-US')
        await load()
        localStorage.setItem('NAO_UI_THEME', 'light')
        localStorage.setItem('NAO_UI_LOCALE', 'zh-CN')
        await load()
        expect(document.documentElement.classList.contains('dark')).toBe(false)
        expect(document.documentElement.lang).toBe('zh-CN')
        expect(getLocale().value).toBe('zh-CN')
    })
})
