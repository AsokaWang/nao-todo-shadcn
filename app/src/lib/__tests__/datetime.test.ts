import { describe, expect, it } from 'vitest'
import { locale } from '@nao-todo/shared/locales'
import { formatDateTime } from '@/lib/datetime'

describe('formatDateTime', () => {
    const value = '2026-12-11T11:25:00.000Z'

    it('formats with the English locale without CJK or 上午/下午', () => {
        locale.value = 'en-US'
        const text = formatDateTime(value)
        expect(text).not.toMatch(/[\u4e00-\u9fff]/)
        expect(text).not.toMatch(/上午|下午/)
        locale.value = 'zh-CN'
    })

    it('formats with the Chinese locale', () => {
        locale.value = 'zh-CN'
        const text = formatDateTime(value)
        expect(text.length).toBeGreaterThan(0)
        expect(text).not.toMatch(/AM|PM/)
    })

    it('returns an empty string for invalid input', () => {
        expect(formatDateTime(null)).toBe('')
        expect(formatDateTime('not-a-date')).toBe('')
    })
})
