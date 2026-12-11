<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { AlertDialogActionProps } from 'reka-ui'
import { computed } from 'vue'
import { AlertDialogAction, useForwardProps } from 'reka-ui'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const props = defineProps<AlertDialogActionProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
    const { class: _class, ...rest } = props
    return rest
})

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
    <AlertDialogAction v-bind="forwarded" :class="cn(buttonVariants(), props.class)">
        <slot />
    </AlertDialogAction>
</template>
