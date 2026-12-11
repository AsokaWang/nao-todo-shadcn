import type { RouteLocationNormalized, Router } from 'vue-router'

export const readRedirect = (route: RouteLocationNormalized): string | null => {
    const redirect = route.query.redirect
    if (typeof redirect !== 'string') return null
    if (!redirect.startsWith('/') || redirect.startsWith('//')) return null
    return redirect
}

export const goAfterAuth = async (router: Router, route: RouteLocationNormalized) => {
    await router.replace(readRedirect(route) ?? '/tasks')
}

export const authRedirectQuery = (route: RouteLocationNormalized) => {
    const target = readRedirect(route)
    return target ? { redirect: target } : {}
}
