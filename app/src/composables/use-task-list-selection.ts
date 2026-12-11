import { ref } from 'vue'
import type { TaskListKey } from '@/lib/task-lists'

export const useTaskListSelection = (initial: TaskListKey = 'all') => {
    const activeList = ref<TaskListKey>(initial)
    const selectListKey = (key: TaskListKey) => {
        activeList.value = key
    }
    return { activeList, selectListKey }
}
