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
})
