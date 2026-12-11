<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
    title: string
    description?: string
    class?: HTMLAttributes['class']
}>()
</script>

<template>
    <div
        :class="
            cn(
                'flex flex-col items-center justify-center gap-2 px-6 py-16 text-center',
                props.class
            )
        "
    >
        <div
            v-if="$slots.icon"
            class="mb-1 text-muted-foreground [&_svg]:size-10"
            aria-hidden="true"
        >
            <slot name="icon" />
        </div>
        <p class="text-sm font-medium">{{ title }}</p>
        <p v-if="description" class="max-w-sm text-xs text-muted-foreground">
            {{ description }}
        </p>
        <div v-if="$slots.action" class="mt-2">
            <slot name="action" />
        </div>
    </div>
</template>
