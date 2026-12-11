<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const model = defineModel<string | number>()

const props = withDefaults(
    defineProps<{
        class?: HTMLAttributes['class']
        type?: string
    }>(),
    { type: 'text' }
)
</script>

<template>
    <input
        v-model="model"
        v-bind="$attrs"
        :type="props.type"
        :class="
            cn(
                'flex h-10 w-full rounded-sm border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm',
                props.class
            )
        "
    />
</template>
