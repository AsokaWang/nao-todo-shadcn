import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { i18n } from '@nao-todo/shared/locales'
import TasksWorkspace from '@/views/tasks/TasksWorkspace.vue'
import {
    createInMemoryWorkspaceApi,
    INBOX_PROJECT_ID,
    resetWorkspaceApi,
    setWorkspaceApi
} from '@/lib/workspace-api'
import { makeTask } from '@/lib/__tests__/factories'

const baseTask = {
    description: '',
    state: 'todo',
    priority: 'low',
    startAt: null,
    endAt: null,
    tags: [],
    remindAt: null,
    remindRepeat: 'none' as const,
    remindTime: null,
    remindWeekdays: []
}

const mountWorkspace = async () => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/tasks', name: 'tasks', component: { template: '<div />' } },
            { path: '/auth/signin', name: 'auth-signin', component: { template: '<div />' } }
        ]
    })
    await router.push('/tasks')
    await router.isReady()
    const wrapper = mount(TasksWorkspace, {
        global: { plugins: [createPinia(), router, i18n] }
    })
    await flushPromises()
    await flushPromises()
    return { wrapper, router }
}

describe('TasksWorkspace', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        )
        window.matchMedia = vi.fn().mockImplementation(() => ({
            matches: false,
            media: '',
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false
        }))
    })

    afterEach(() => {
        vi.unstubAllGlobals()
        resetWorkspaceApi()
    })

    it('falls back to the default list and shows its empty state', async () => {
        setWorkspaceApi(createInMemoryWorkspaceApi({ latencyMs: 0 }))
        const { wrapper, router } = await mountWorkspace()
        expect(wrapper.text()).toContain('收集箱')
        expect(wrapper.text()).toContain('还没有任务')
        expect(router.currentRoute.value.query.project).toBe(INBOX_PROJECT_ID)
    })

    it('lists tasks and filters by the selected list', async () => {
        const api = createInMemoryWorkspaceApi({ latencyMs: 0 })
        const project = await api.createProject({ name: '工作', icon: 'list', description: '' })
        await api.createTask({ ...baseTask, name: '写周报', projectId: project.id })
        await api.createTask({ ...baseTask, name: '买菜', projectId: INBOX_PROJECT_ID })
        setWorkspaceApi(api)

        const { wrapper, router } = await mountWorkspace()
        // 落地视图 = 默认清单（收集箱），只显示其任务
        expect(wrapper.text()).toContain('买菜')
        expect(wrapper.text()).not.toContain('写周报')

        const workButton = wrapper
            .findAll('button')
            .find((button) => button.text().trim().startsWith('工作'))
        expect(workButton).toBeTruthy()
        await workButton!.trigger('click')
        await flushPromises()

        expect(wrapper.text()).toContain('写周报')
        expect(wrapper.text()).not.toContain('买菜')
        expect(router.currentRoute.value.query.project).toBe(project.id)
    })

    it('sorts completed tasks below open tasks', async () => {
        const api = createInMemoryWorkspaceApi({ latencyMs: 0 })
        const done = makeTask({ id: 'done-1', name: '已完成', state: 'done' })
        const open = makeTask({ id: 'open-1', name: '未完成', state: 'todo', priority: 'high' })
        await api.createTask({
            ...baseTask,
            name: done.name,
            state: 'done',
            projectId: INBOX_PROJECT_ID
        })
        await api.createTask({
            ...baseTask,
            name: open.name,
            priority: 'high',
            projectId: INBOX_PROJECT_ID
        })
        setWorkspaceApi(api)

        const { wrapper } = await mountWorkspace()
        const text = wrapper.find('ul[role="list"]').text()
        expect(text.indexOf('未完成')).toBeLessThan(text.indexOf('已完成'))
    })
})
