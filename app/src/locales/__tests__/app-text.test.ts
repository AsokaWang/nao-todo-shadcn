import { describe, expect, it } from 'vitest'
import { locale } from '@nao-todo/shared/locales'
import { appMessages, tApp } from '@/locales/app-text'
import { TASK_LIST_KEYS, taskListLabelKey } from '@/lib/task-lists'
import { useTaskListSelection } from '@/composables/use-task-list-selection'

const cjk = /[\u4e00-\u9fff]/

describe('app-text i18n', () => {
    it('uses one exact Unicode password rule copy for hints and errors', () => {
        const copy = '8–24 个 Unicode 字符，至少包含字母和数字，不含空白；UTF-8 编码最多 72 字节'
        expect(appMessages['auth.passwordRuleHint'].zh).toBe(copy)
        expect(appMessages['auth.signUp.passwordInvalid'].zh).toBe(copy)
        expect(appMessages['auth.passwordRuleHint'].en).toBe(appMessages['auth.signUp.passwordInvalid'].en)
    })

    it('has an English translation without CJK for every user-facing key', () => {
        for (const key of Object.keys(appMessages)) {
            locale.value = 'en-US'
            const text = tApp(key as keyof typeof appMessages, {
                n: 1,
                name: 'x',
                label: 'x',
                time: 'x',
                version: '0.1.0',
                fields: 'x'
            })
            expect(text, `key=${key}`).not.toMatch(cjk)
        }
        locale.value = 'zh-CN'
    })

    it('uses stable ASCII keys for built-in lists', () => {
        for (const key of TASK_LIST_KEYS) {
            expect(key).not.toMatch(cjk)
            expect(taskListLabelKey(key)).toBe(`tasks.list.${key}`)
        }
    })

    it('keeps the selected list when the locale changes', () => {
        const { activeList, selectListKey } = useTaskListSelection()
        selectListKey('today')
        locale.value = 'en-US'
        expect(activeList.value).toBe('today')
        locale.value = 'zh-CN'
        expect(activeList.value).toBe('today')
    })
})
