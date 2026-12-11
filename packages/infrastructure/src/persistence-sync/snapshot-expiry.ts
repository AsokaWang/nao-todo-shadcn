/**
 * 冲突快照过期判定（纯函数）
 * @description 「采用云端」写回前的例外④：本地同步 base 已新于快照携带的服务端版本 ⇒ 快照过期，
 *              不得用旧快照覆盖本地行。抽为纯函数供单测覆盖（D-3）。
 */
export const isConflictSnapshotExpired = (
    currentBase: string | undefined,
    serverUpdatedAt: string | undefined
): boolean => {
    if (!serverUpdatedAt || !currentBase) return false
    return (Date.parse(currentBase) || 0) > (Date.parse(serverUpdatedAt) || 0)
}
