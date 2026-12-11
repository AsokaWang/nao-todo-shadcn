<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { DropdownMenuContentEmits, DropdownMenuContentProps } from 'reka-ui'
import { computed } from 'vue'
import {
    DropdownMenuContent,
    DropdownMenuPortal,
    useForwardPropsEmits
} from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps<
    DropdownMenuContentProps & { class?: HTMLAttributes['class'] }
>()
const emits = defineEmits<DropdownMenuContentEmits>()

const delegatedProps = computed(() => {
    const { class: _class, ...rest } = props
    return rest
})

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
    <DropdownMenuPortal>
        <DropdownMenuContent
            v-bind="forwarded"
            :class="
                cn(
                    'z-50 min-w-[9rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95',
                    props.class
                )
            "
        >
            <slot />
        </DropdownMenuContent>
    </DropdownMenuPortal>
</template>
