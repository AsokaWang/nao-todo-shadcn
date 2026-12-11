import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { Button } from '@/components/ui/button'

describe('shadcn-vue button', () => {
    it('renders slot content', () => {
        const wrapper = mount(Button, { slots: { default: '继续' } })
        expect(wrapper.text()).toContain('继续')
        expect(wrapper.attributes('type')).toBeUndefined()
    })

    it('applies destructive variant classes', () => {
        const wrapper = mount(Button, {
            props: { variant: 'destructive' },
            slots: { default: '删除' }
        })
        expect(wrapper.classes()).toContain('bg-destructive')
    })
})
