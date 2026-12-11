import { TaskDomain, TaskUseCase, type TaskStore } from '@nao-todo/domain-task'
import { newLocalTaskRepository } from '@nao-todo/infrastructure/src/persistence-local/repos/task-repo-impl'
import { syncService } from '@nao-todo/infrastructure/src/persistence-sync/sync-service'

export const createTaskUseCase = (store: TaskStore) => {
    const repository = newLocalTaskRepository()
    return new TaskUseCase(new TaskDomain(repository), repository, store)
}

export const pullTasks = () => syncService.pullAll()

export const pushTasks = () => syncService.pushAll()
