<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
    defineProps<{
        class?: HTMLAttributes['class']
        variant?: 'info' | 'error'
        role?: string
    }>(),
    { variant: 'info', role: 'status' }
)
</script>

<template>
    <div
        :role="props.role"
        :class="
            cn(
                'flex items-start gap-2 rounded-sm border px-3 py-2 text-sm',
                props.variant === 'error'
                    ? 'border-destructive/40 bg-destructive/10 text-destructive'
                    : 'border-border bg-muted/60 text-foreground',
                props.class
            )
        "
    >
        <slot />
    </div>
</template>
