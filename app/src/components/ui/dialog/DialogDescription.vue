<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { DialogDescriptionProps } from 'reka-ui'
import { computed } from 'vue'
import { DialogDescription, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<DialogDescriptionProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
    const { class: _class, ...rest } = props
    return rest
})

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
    <DialogDescription
        v-bind="forwarded"
        :class="cn('text-sm text-muted-foreground', props.class)"
    >
        <slot />
    </DialogDescription>
</template>
