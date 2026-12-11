import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { USER_JWT_LOCALSTORAGE_KEY, type UserDeletion } from '@nao-todo/domain-identity'

export const useUserStore = defineStore('user', () => {
    const token = ref(localStorage.getItem(USER_JWT_LOCALSTORAGE_KEY) ?? '')
    const isAuthenticated = ref(token.value !== '')
    const userDeletion = ref<UserDeletion>({ isPending: false })
    const deletedAt = ref<string | null>(null)

    const hasSession = computed(() => token.value !== '')

    const setIsAuthenticated = (value: boolean) => {
        isAuthenticated.value = value
    }

    const setUserToken = (value: string) => {
        token.value = value
        if (value) localStorage.setItem(USER_JWT_LOCALSTORAGE_KEY, value)
        else localStorage.removeItem(USER_JWT_LOCALSTORAGE_KEY)
    }

    const setUserDeletion = (value: UserDeletion) => {
        userDeletion.value = value
    }

    const getUserToken = () => token.value

    const getIsAuthenticated = () => isAuthenticated.value

    const clearAuthData = () => {
        token.value = ''
        isAuthenticated.value = false
        userDeletion.value = { isPending: false }
        localStorage.removeItem(USER_JWT_LOCALSTORAGE_KEY)
    }

    return {
        token,
        isAuthenticated,
        userDeletion,
        deletedAt,
        hasSession,
        setIsAuthenticated,
        setUserToken,
        setUserDeletion,
        getUserToken,
        getIsAuthenticated,
        clearAuthData
    }
})
