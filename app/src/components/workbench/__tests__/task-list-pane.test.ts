import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TaskListPane from '@/components/workbench/TaskListPane.vue'
import TaskRow from '@/components/workbench/TaskRow.vue'
import { makeTask } from '@/lib/__tests__/factories'

const baseProps = {
    title: '收集箱',
    count: 0,
    tasks: [],
    projectNames: {},
    showProjectName: false,
    loading: false,
    loadError: false,
    emptyKind: 'list' as const,
    limitReached: false,
    showMenuButton: false
}

describe('TaskListPane states', () => {
    it('renders the list-specific empty copy', () => {
        const wrapper = mount(TaskListPane, { props: baseProps })
        expect(wrapper.text()).toContain('收集箱还没有任务')
    })

    it('renders all-tasks and zero-list empty copies', () => {
        expect(
            mount(TaskListPane, { props: { ...baseProps, emptyKind: 'all' } }).text()
        ).toContain('暂无任务')
        expect(
            mount(TaskListPane, { props: { ...baseProps, emptyKind: 'no-list' } }).text()
        ).toContain('先新建一个清单')
    })

    it('shows skeletons while loading and a retryable error', async () => {
        const loading = mount(TaskListPane, { props: { ...baseProps, loading: true } })
        expect(loading.find('[aria-busy="true"]').exists()).toBe(true)

        const failed = mount(TaskListPane, { props: { ...baseProps, loadError: true } })
        expect(failed.text()).toContain('加载失败')
        const retry = failed.findAll('button').find((button) => button.text().includes('重试'))
        expect(retry).toBeTruthy()
        await retry!.trigger('click')
        expect(failed.emitted('retry')).toBeTruthy()
    })

    it('shows the 100-row limit notice when capped', () => {
        const wrapper = mount(TaskListPane, {
            props: {
                ...baseProps,
                tasks: [makeTask()],
                count: 101,
                limitReached: true
            }
        })
        expect(wrapper.text()).toContain('仅显示最近 100 条')
        expect(wrapper.find('[role="status"]').exists()).toBe(true)
    })
})

describe('TaskRow', () => {
    it('hides the dot for low priority and shows it for medium', () => {
        const low = mount(TaskRow, {
            props: { task: makeTask({ priority: 'low' }), showProjectName: false }
        })
        expect(low.find('[role="img"]').exists()).toBe(false)

        const medium = mount(TaskRow, {
            props: { task: makeTask({ priority: 'medium' }), showProjectName: false }
        })
        expect(medium.find('[role="img"]').attributes('aria-label')).toBe('中')
    })

    it('strikes through completed titles and keeps in-progress unstruck', () => {
        const done = mount(TaskRow, {
            props: { task: makeTask({ state: 'done', name: '完成项' }), showProjectName: false }
        })
        expect(done.text()).toContain('完成项')
        expect(done.html()).toContain('line-through')

        const doing = mount(TaskRow, {
            props: {
                task: makeTask({ state: 'in-progress', name: '进行项' }),
                showProjectName: false
            }
        })
        expect(doing.html()).not.toContain('line-through')
    })

    it('renders the list name only when requested', () => {
        const withName = mount(TaskRow, {
            props: { task: makeTask(), projectName: '工作', showProjectName: true }
        })
        expect(withName.text()).toContain('工作')

        const withoutName = mount(TaskRow, {
            props: { task: makeTask(), projectName: '工作', showProjectName: false }
        })
        expect(withoutName.text()).not.toContain('工作')
    })
})
