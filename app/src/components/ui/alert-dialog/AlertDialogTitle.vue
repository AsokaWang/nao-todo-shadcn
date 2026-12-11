<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { AlertDialogTitleProps } from 'reka-ui'
import { computed } from 'vue'
import { AlertDialogTitle, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<AlertDialogTitleProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
    const { class: _class, ...rest } = props
    return rest
})

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
    <AlertDialogTitle
        v-bind="forwarded"
        :class="cn('text-base leading-none font-semibold tracking-tight', props.class)"
    >
        <slot />
    </AlertDialogTitle>
</template>
