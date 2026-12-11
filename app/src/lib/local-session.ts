import {
    extractUserIdFromJwt,
    localSession
} from '@nao-todo/infrastructure/src/persistence-local/session/local-session'

export const bindLocalSession = (token: string | null) => {
    const userId = token ? extractUserIdFromJwt(token) : null
    localSession.setCurrentUserId(userId)
}

export const unbindLocalSession = () => {
    localSession.clear()
}
