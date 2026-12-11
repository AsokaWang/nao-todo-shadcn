<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
import { computed } from 'vue'
import {
    DialogContent,
    DialogOverlay,
    DialogPortal,
    useForwardPropsEmits
} from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
    defineProps<
        DialogContentProps & {
            class?: HTMLAttributes['class']
            side?: 'left' | 'right'
        }
    >(),
    { side: 'right' }
)
const emits = defineEmits<DialogContentEmits>()

const delegatedProps = computed(() => {
    const { class: _class, side: _side, ...rest } = props
    return rest
})

const forwarded = useForwardPropsEmits(delegatedProps, emits)

const sideClass = computed(() =>
    props.side === 'left' ? 'left-0 border-r' : 'right-0 border-l'
)
</script>

<template>
    <DialogPortal>
        <DialogOverlay
            class="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0"
        />
        <DialogContent
            v-bind="forwarded"
            :class="
                cn(
                    'fixed top-0 z-50 flex h-dvh w-full max-w-md flex-col overflow-y-auto border-border bg-card p-0 text-card-foreground shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0',
                    sideClass,
                    props.class
                )
            "
        >
            <slot />
        </DialogContent>
    </DialogPortal>
</template>
