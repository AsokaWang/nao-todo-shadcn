<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
    <div
        data-slot="card"
        :class="
            cn(
                'flex flex-col gap-6 rounded-md border bg-card py-6 text-card-foreground shadow-[0_1px_2px_0_rgb(0_0_0/4%)]',
                props.class
            )
        "
    >
        <slot />
    </div>
</template>
