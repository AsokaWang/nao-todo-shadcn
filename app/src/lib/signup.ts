import { getRequesterImpl } from '@nao-todo/shared/requester'
import type { AppTextKey } from '@/locales/app-text'

export type SignUpPayload = {
    email: string
    password: string
    nickname: string
    inviteCode: string
}

export type SignUpResult = {
    code: number
    message: string
}

export type SignUpErrorField = 'email' | 'password' | 'invite' | 'form'

export type SignUpErrorMapping = {
    field: SignUpErrorField
    textKey: AppTextKey
}

type SignUpResponse = {
    code?: number
    message?: string
}

export const signUpWithInvite = async (payload: SignUpPayload): Promise<SignUpResult> => {
    try {
        const response = await getRequesterImpl().post('/auth/signup', payload)
        const data = (response.data ?? null) as SignUpResponse | null
        return {
            code: typeof data?.code === 'number' ? data.code : -1,
            message: data?.message ?? ''
        }
    } catch {
        return { code: -1, message: '' }
    }
}

export const mapSignUpError = (code: number): SignUpErrorMapping => {
    switch (code) {
        case 10004:
            return { field: 'invite', textKey: 'auth.signUp.inviteCodeRequired' }
        case 10003:
            return { field: 'invite', textKey: 'auth.signUp.inviteCodeInvalid' }
        case 10001:
            return { field: 'password', textKey: 'auth.signUp.passwordInvalid' }
        case 10005:
            return { field: 'email', textKey: 'auth.signUp.emailTaken' }
        case 10002:
            return { field: 'form', textKey: 'auth.signUp.registerFailed' }
        case -1:
            return { field: 'form', textKey: 'auth.signUp.networkFailed' }
        default:
            return { field: 'form', textKey: 'auth.signUp.registerFailed' }
    }
}
