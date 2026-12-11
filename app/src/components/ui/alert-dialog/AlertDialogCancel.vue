<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { AlertDialogCancelProps } from 'reka-ui'
import { computed } from 'vue'
import { AlertDialogCancel, useForwardProps } from 'reka-ui'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const props = defineProps<AlertDialogCancelProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
    const { class: _class, ...rest } = props
    return rest
})

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
    <AlertDialogCancel
        v-bind="forwarded"
        :class="cn(buttonVariants({ variant: 'outline' }), props.class)"
    >
        <slot />
    </AlertDialogCancel>
</template>
