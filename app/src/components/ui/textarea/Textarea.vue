<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const model = defineModel<string>()
const props = withDefaults(
    defineProps<{ class?: HTMLAttributes['class']; rows?: number }>(),
    { rows: 4 }
)
</script>

<template>
    <textarea
        v-model="model"
        v-bind="$attrs"
        :rows="props.rows"
        :class="
            cn(
                'flex min-h-20 w-full resize-y rounded-sm border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm',
                props.class
            )
        "
    />
</template>
