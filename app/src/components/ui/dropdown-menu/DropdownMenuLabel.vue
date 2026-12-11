<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { DropdownMenuLabelProps } from 'reka-ui'
import { computed } from 'vue'
import { DropdownMenuLabel, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<DropdownMenuLabelProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
    const { class: _class, ...rest } = props
    return rest
})

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
    <DropdownMenuLabel
        v-bind="forwarded"
        :class="cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', props.class)"
    >
        <slot />
    </DropdownMenuLabel>
</template>
