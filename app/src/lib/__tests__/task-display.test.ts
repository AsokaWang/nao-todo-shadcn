import { describe, expect, it } from 'vitest'
import dayjs from 'dayjs'
import {
    formatTaskDate,
    isTaskDone,
    priorityDotClass,
    sortTasksForDisplay,
    toDateInputValue,
    toTaskEndAt
} from '@/lib/task-display'
import { makeTask } from './factories'

describe('task display helpers', () => {
    it('hides the dot for low priority and shows it for medium/high/urgent', () => {
        expect(priorityDotClass.low).toBeUndefined()
        expect(priorityDotClass.medium).toBe('bg-p3')
        expect(priorityDotClass.high).toBe('bg-p2')
        expect(priorityDotClass.urgent).toBe('bg-p1')
    })

    it('treats in-progress as not done', () => {
        expect(isTaskDone(makeTask({ state: 'done' }))).toBe(true)
        expect(isTaskDone(makeTask({ state: 'in-progress' }))).toBe(false)
        expect(isTaskDone(makeTask({ state: 'todo' }))).toBe(false)
    })

    it('sorts done tasks last and newest first within a group', () => {
        const older = makeTask({ id: 'a', createdAt: '2026-12-10T09:00:00.000Z' })
        const newer = makeTask({ id: 'b', createdAt: '2026-12-11T09:00:00.000Z' })
        const done = makeTask({
            id: 'c',
            state: 'done',
            createdAt: '2026-12-11T11:00:00.000Z'
        })
        const sorted = sortTasksForDisplay([older, done, newer])
        expect(sorted.map((task) => task.id)).toEqual(['b', 'a', 'c'])
    })

    it('formats today / tomorrow / MM-DD and cross-year dates', () => {
        expect(formatTaskDate(dayjs().toISOString())).toBe('今天')
        expect(formatTaskDate(dayjs().add(1, 'day').toISOString())).toBe('明天')
        expect(formatTaskDate('2026-03-05T12:00:00.000Z')).toBe('03-05')
        expect(formatTaskDate('2027-01-09T12:00:00.000Z')).toBe('2027-01-09')
        expect(formatTaskDate(null)).toBe('')
    })

    it('maps a date input to local end-of-day ISO and back', () => {
        const endAt = toTaskEndAt('2026-12-12')
        expect(endAt).not.toBeNull()
        const date = dayjs(endAt!)
        expect(date.format('YYYY-MM-DD')).toBe('2026-12-12')
        expect(date.format('HH:mm:ss.SSS')).toBe('23:59:59.999')
        expect(toDateInputValue(endAt)).toBe('2026-12-12')
        expect(toTaskEndAt('')).toBeNull()
    })
})
