import { AuthService, AuthUseCase, type AuthStore } from '@nao-todo/domain-identity'
import { useAuthRepository } from '@nao-todo/infrastructure/src/persistence-go/identity/auth-repo-impl'
import { getRequesterImpl } from '@nao-todo/shared/requester'
import { beginCheckIn, endCheckIn } from '@nao-todo/shared/requester/checkin-window'
import { recordCheckInAttempt } from '@nao-todo/shared/session-renewal'

export const createAuthUseCase = (store: AuthStore) => {
    const repository = useAuthRepository(getRequesterImpl())
    const domain = new AuthService(repository)
    return new AuthUseCase(domain, store, {
        recordCheckInAttempt,
        beginCheckIn,
        endCheckIn
    })
}
