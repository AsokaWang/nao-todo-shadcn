import { describe, expect, it } from 'vitest'
import { mapSignUpError } from '@/lib/signup'

describe('mapSignUpError', () => {
    it('maps 10004 / 10003 to the invite field', () => {
        expect(mapSignUpError(10004)).toEqual({
            field: 'invite',
            textKey: 'auth.signUp.inviteCodeRequired'
        })
        expect(mapSignUpError(10003)).toEqual({
            field: 'invite',
            textKey: 'auth.signUp.inviteCodeInvalid'
        })
    })

    it('keeps 10005 and 10002 distinct in both text and focus', () => {
        const emailTaken = mapSignUpError(10005)
        const genericFailure = mapSignUpError(10002)
        expect(emailTaken.field).toBe('email')
        expect(emailTaken.textKey).toBe('auth.signUp.emailTaken')
        expect(genericFailure.field).toBe('form')
        expect(genericFailure.textKey).toBe('auth.signUp.registerFailed')
        expect(emailTaken.textKey).not.toBe(genericFailure.textKey)
        expect(emailTaken.field).not.toBe(genericFailure.field)
    })

    it('maps 10001 to the password field', () => {
        expect(mapSignUpError(10001)).toEqual({
            field: 'password',
            textKey: 'auth.signUp.passwordInvalid'
        })
    })
})
