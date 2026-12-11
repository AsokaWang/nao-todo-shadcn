import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nao-todo/infrastructure/src/persistence-sync/conflict-journal', () => ({
    listConflicts: vi.fn().mockResolvedValue({
        items: [
            {
                id: 'tasks:1:2026-12-11T10:00:00Z',
                kind: 'stale',
                table: 'tasks',
                entityId: '1',
                loser: { id: '1', name: '云端旧标题' },
                at: '2026-12-11T10:00:00Z',
                conflictFields: ['name']
            }
        ],
        folded: false,
        foldedReason: null
    }),
    resolveConflictKeepServer: vi.fn().mockResolvedValue({ ok: true, remaining: 0 }),
    resolveConflictRetryLocal: vi.fn().mockResolvedValue({ ok: true, remaining: 0 })
}))

vi.mock('@nao-todo/infrastructure/src/persistence-local/session/local-session', () => ({
    localSession: { getCurrentUserId: () => 'user-1' }
}))

vi.mock('@nao-todo/infrastructure/src/persistence-sync/sync-status', () => ({
    syncStatus: { setConflictCount: vi.fn() }
}))

import { locale } from '@nao-todo/shared/locales'
import ConflictDialog from '@/components/sync/ConflictDialog.vue'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

const pressTab = (shiftKey = false) => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true }))
}

describe('ConflictDialog', () => {
    it('renders without CJK in English mode', async () => {
        locale.value = 'en-US'
        const wrapper = mount(ConflictDialog)
        await flush()
        await wrapper.vm.$nextTick()
        expect(wrapper.text()).not.toMatch(/[\u4e00-\u9fff]/)
        locale.value = 'zh-CN'
    })

    it('offers record-level keep-mine / keep-server choices', async () => {
        const wrapper = mount(ConflictDialog)
        await flush()
        await wrapper.vm.$nextTick()
        expect(wrapper.text()).toContain('同步冲突')
        expect(wrapper.text()).toContain('保留我的')
        expect(wrapper.text()).toContain('采用云端')
        expect(wrapper.text()).toContain('name')
        expect(wrapper.text()).toContain('稍后处理')
    })
    it('打开即聚焦弹窗内元素，Tab/Shift+Tab 闭环，卸载后焦点还原（F2）', async () => {
        const trigger = document.createElement('button')
        trigger.textContent = 'open'
        document.body.appendChild(trigger)
        trigger.focus()

        const wrapper = mount(ConflictDialog, { attachTo: document.body })
        await flush()
        await wrapper.vm.$nextTick()

        const dialog = wrapper.find('[role="dialog"]')
        const focusable = Array.from(
            dialog.element.querySelectorAll<HTMLElement>('button:not([disabled])')
        )
        expect(focusable.length).toBeGreaterThan(0)
        expect(dialog.element.contains(document.activeElement)).toBe(true)

        // 末位 Tab ⇒ 回绕到首位
        focusable[focusable.length - 1].focus()
        pressTab()
        expect(document.activeElement).toBe(focusable[0])

        // 首位 Shift+Tab ⇒ 回绕到末位
        focusable[0].focus()
        pressTab(true)
        expect(document.activeElement).toBe(focusable[focusable.length - 1])

        wrapper.unmount()
        expect(document.activeElement).toBe(trigger)
        trigger.remove()
    })

    it('触发元素已被移除时，焦点归还常驻「同步状态」按钮（F2 归还）', async () => {
        const trigger = document.createElement('button')
        trigger.textContent = 'conflict 1'
        document.body.appendChild(trigger)
        trigger.focus()
        const fallback = document.createElement('button')
        fallback.setAttribute('data-sync-status-trigger', '')
        fallback.textContent = 'synced'
        document.body.appendChild(fallback)

        const wrapper = mount(ConflictDialog, { attachTo: document.body })
        await flush()
        await wrapper.vm.$nextTick()

        trigger.remove()
        wrapper.unmount()
        expect(document.activeElement).toBe(fallback)
        fallback.remove()
    })

    it('打开时焦点已在 BODY（触发行已移除）⇒ 关闭后归还同步状态按钮（F2 归还）', async () => {
        const fallback = document.createElement('button')
        fallback.setAttribute('data-sync-status-trigger', '')
        fallback.textContent = 'synced'
        document.body.appendChild(fallback)
        ;(document.activeElement as HTMLElement | null)?.blur?.()

        const wrapper = mount(ConflictDialog, { attachTo: document.body })
        await flush()
        await wrapper.vm.$nextTick()

        wrapper.unmount()
        expect(document.activeElement).toBe(fallback)
        fallback.remove()
    })
})
