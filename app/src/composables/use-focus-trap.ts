/**
 * 焦点闭环（F2 / P0）：弹窗通用焦点管理
 * @description 打开时把焦点移入弹窗首个可操作元素；Tab / Shift+Tab 在弹窗内循环；
 *              Esc 触发关闭；卸载时把焦点归还给打开前的触发元素。
 *              背景页不设 inert（改动面过大），以 keydown 拦截实现等效 trap。
 *              覆盖 ConflictDialog / SettingsDialog / 登出确认框，保证三处行为一致。
 */
import { nextTick, onMounted, onUnmounted, type Ref } from 'vue'

/** 弹窗内可聚焦元素（`tabindex="-1"` 的容器不在内） */
const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export interface FocusTrapOptions {
    /** Esc 触发（通常为 emit('close')） */
    onClose?: () => void
    /**
     * 归还兜底选择器：打开前聚焦的触发元素已从 DOM 移除时（如冲突弹窗由列表行内按钮打开，
     * 关闭后该行已被移除），改聚焦该常驻元素（如「同步状态」按钮），避免焦点落 BODY（F2 归还）。
     */
    fallbackFocusSelector?: string
}

export const useFocusTrap = (
    root: Ref<HTMLElement | null>,
    options: FocusTrapOptions = {}
): void => {
    let previouslyFocused: HTMLElement | null = null

    const focusables = (): HTMLElement[] => {
        if (!root.value) return []
        return Array.from(root.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    }

    const onKeydown = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
            options.onClose?.()
            return
        }
        if (event.key !== 'Tab') return
        const element = root.value
        if (!element) return
        const nodes = focusables()
        if (nodes.length === 0) {
            event.preventDefault()
            element.focus()
            return
        }
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
        if (!active || !element.contains(active)) {
            event.preventDefault()
            ;(event.shiftKey ? last : first).focus()
            return
        }
        if (event.shiftKey && active === first) {
            event.preventDefault()
            last.focus()
        } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus()
        }
    }

    onMounted(async () => {
        previouslyFocused =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        window.addEventListener('keydown', onKeydown)
        await nextTick()
        // 打开即聚焦首个可操作元素（无则聚焦容器，容器需 tabindex="-1"）
        const nodes = focusables()
        ;(nodes[0] ?? root.value)?.focus()
    })

    onUnmounted(() => {
        window.removeEventListener('keydown', onKeydown)
        const previous = previouslyFocused
        // `document.body` 虽在文档中，但不是有意义的归还目标（弹窗打开瞬间触发行已被移除时
        // activeElement 已退化为 BODY）⇒ 视同无触发元素，走兜底选择器（F2 归还）
        if (previous && previous !== document.body && document.body.contains(previous)) {
            previous.focus()
            return
        }
        const fallback = options.fallbackFocusSelector
            ? document.querySelector<HTMLElement>(options.fallbackFocusSelector)
            : null
        fallback?.focus()
    })
}
