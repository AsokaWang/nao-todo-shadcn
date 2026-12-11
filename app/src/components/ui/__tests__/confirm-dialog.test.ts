import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ConfirmDialog from '@/components/ui/confirm-dialog.vue'

const flush = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))
}

const pressTab = (shiftKey = false) => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true }))
}

describe('ConfirmDialog 焦点闭环（F2 共用焦点管理）', () => {
    it('打开即聚焦弹窗内元素，Tab/Shift+Tab 闭环，Esc 取消，卸载后焦点归还', async () => {
        const trigger = document.createElement('button')
        trigger.textContent = 'sign out'
        document.body.appendChild(trigger)
        trigger.focus()

        const wrapper = mount(ConfirmDialog, {
            attachTo: document.body,
            props: { title: 'T', message: 'M', confirmLabel: 'OK', cancelLabel: 'Cancel' }
        })
        await flush()

        const dialog = wrapper.find('[role="dialog"]')
        const buttons = Array.from(
            dialog.element.querySelectorAll<HTMLElement>('button:not([disabled])')
        )
        expect(buttons.length).toBeGreaterThanOrEqual(2)
        expect(dialog.element.contains(document.activeElement)).toBe(true)

        buttons[buttons.length - 1].focus()
        pressTab()
        expect(document.activeElement).toBe(buttons[0])

        buttons[0].focus()
        pressTab(true)
        expect(document.activeElement).toBe(buttons[buttons.length - 1])

        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(wrapper.emitted('cancel')).toHaveLength(1)

        wrapper.unmount()
        expect(document.activeElement).toBe(trigger)
        trigger.remove()
    })
})
