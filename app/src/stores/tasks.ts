import { defineStore } from 'pinia'
import type { TaskViewObject } from '@nao-todo/domain-task'

export const useTaskStore = defineStore('tasks', {
    state: () => ({
        tasks: [] as TaskViewObject[]
    }),
    actions: {
        setTasks(tasks: TaskViewObject[]) {
            this.tasks = tasks
        },
        addTask(task: TaskViewObject) {
            this.tasks = [task, ...this.tasks.filter((item) => item.id !== task.id)]
        },
        addTasks(tasks: TaskViewObject[]) {
            const incoming = new Map(tasks.map((task) => [task.id, task]))
            const merged = this.tasks.map((task) => incoming.get(task.id) ?? task)
            for (const task of tasks) {
                if (!merged.some((item) => item.id === task.id)) merged.push(task)
            }
            this.tasks = merged
        },
        updateTask(id: string, update: Partial<TaskViewObject>) {
            this.tasks = this.tasks.map((task) =>
                task.id === id ? { ...task, ...update } : task
            )
        },
        getTask(id: string) {
            return this.tasks.find((task) => task.id === id)
        },
        removeTask(id: string) {
            this.tasks = this.tasks.filter((task) => task.id !== id)
        }
    }
})
