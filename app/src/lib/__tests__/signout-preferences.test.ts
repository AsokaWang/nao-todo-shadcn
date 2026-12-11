import { beforeEach, describe, expect, it } from 'vitest'
import {
    DEVICE_LEVEL_STORAGE_KEYS,
    clearUserScopedLocalStorage
} from '@nao-todo/infrastructure/src/persistence-local/deletion/local-storage-policy'
import { UI_LOCALE_KEY, UI_THEME_KEY } from '@nao-todo/shared/constants/storage-keys'

/**
 * F3 回归：登出清库必须保留 Web 端实际写入的主题/语言设备偏好键
 * @description 键常量单一真源 = `@nao-todo/shared/constants/storage-keys`；
 *              此前白名单登记 `USER_THEME_MODE` / `USER_LANGUAGE`，与 `use-ui-preferences`
 *              实际写入的 `NAO_UI_THEME` / `NAO_UI_LOCALE` 不一致 ⇒ 登出后偏好被清（P0-A5/G4）。
 */
describe('clearUserScopedLocalStorage 设备级偏好保留（F3）', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('白名单登记的是 use-ui-preferences 实际写入的键', () => {
        expect(UI_THEME_KEY).toBe('NAO_UI_THEME')
        expect(UI_LOCALE_KEY).toBe('NAO_UI_LOCALE')
        expect(DEVICE_LEVEL_STORAGE_KEYS).toContain(UI_THEME_KEY)
        expect(DEVICE_LEVEL_STORAGE_KEYS).toContain(UI_LOCALE_KEY)
    })

    it('清除身份/业务键，保留主题/语言等设备级键', () => {
        localStorage.setItem(UI_THEME_KEY, 'dark')
        localStorage.setItem(UI_LOCALE_KEY, 'en-US')
        localStorage.setItem('nao.deviceId', 'device-1')
        localStorage.setItem('USER_JWT', 'jwt-live')
        localStorage.setItem('POMODORO_SETTINGS', '{"focus":25}')
        localStorage.setItem('TABLE_CONFIG_tasks', '[]')

        clearUserScopedLocalStorage()

        expect(localStorage.getItem(UI_THEME_KEY)).toBe('dark')
        expect(localStorage.getItem(UI_LOCALE_KEY)).toBe('en-US')
        expect(localStorage.getItem('nao.deviceId')).toBe('device-1')
        expect(localStorage.getItem('USER_JWT')).toBeNull()
        expect(localStorage.getItem('POMODORO_SETTINGS')).toBeNull()
        expect(localStorage.getItem('TABLE_CONFIG_tasks')).toBeNull()
    })

    it('补清语境保留当前会话凭据，但主题/语言仍保留', () => {
        localStorage.setItem(UI_THEME_KEY, 'light')
        localStorage.setItem(UI_LOCALE_KEY, 'zh-CN')
        localStorage.setItem('USER_JWT', 'jwt-next')
        localStorage.setItem('POMODORO_SETTINGS', '{}')

        clearUserScopedLocalStorage({ preserveActiveSessionCredentials: true })

        expect(localStorage.getItem('USER_JWT')).toBe('jwt-next')
        expect(localStorage.getItem(UI_THEME_KEY)).toBe('light')
        expect(localStorage.getItem(UI_LOCALE_KEY)).toBe('zh-CN')
        expect(localStorage.getItem('POMODORO_SETTINGS')).toBeNull()
    })
})
