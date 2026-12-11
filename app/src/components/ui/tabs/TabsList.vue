<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { TabsList, type TabsListProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
    <TabsList
        data-slot="tabs-list"
        :class="
            cn(
                'inline-flex h-9 w-full items-center justify-center rounded-sm bg-muted p-1 text-muted-foreground',
                props.class
            )
        "
    >
        <slot />
    </TabsList>
</template>
