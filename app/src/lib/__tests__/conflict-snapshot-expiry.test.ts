import { describe, expect, it } from 'vitest'
import { isConflictSnapshotExpired } from '@nao-todo/infrastructure/src/persistence-sync/snapshot-expiry'

describe('D-3 冲突快照过期判定', () => {
    it('base 晚于快照的服务端版本 ⇒ 过期（本地胜出重推后的场景）', () => {
        expect(
            isConflictSnapshotExpired('2026-12-11T20:45:43.193+08:00', '2026-12-11T20:45:42.243+08:00')
        ).toBe(true)
    })

    it('base 等于/早于快照版本 ⇒ 不过期（可正常写回云端版本）', () => {
        expect(
            isConflictSnapshotExpired('2026-12-11T20:45:42.243+08:00', '2026-12-11T20:45:42.243+08:00')
        ).toBe(false)
        expect(
            isConflictSnapshotExpired('2026-12-11T20:45:41.100+08:00', '2026-12-11T20:45:42.243+08:00')
        ).toBe(false)
    })

    it('缺任一侧（含非法时间）⇒ 不过期，保持既有写回语义', () => {
        expect(isConflictSnapshotExpired(undefined, '2026-12-11T20:45:42.243+08:00')).toBe(false)
        expect(isConflictSnapshotExpired('2026-12-11T20:45:43.193+08:00', undefined)).toBe(false)
        expect(isConflictSnapshotExpired('not-a-date', 'not-a-date')).toBe(false)
    })
})
