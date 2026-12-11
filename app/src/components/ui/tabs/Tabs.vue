<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { TabsRoot } from 'reka-ui'
import { cn } from '@/lib/utils'

const model = defineModel<string>()
const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
    <TabsRoot
        v-model="model"
        data-slot="tabs"
        :class="cn('flex flex-col gap-4', props.class)"
    >
        <slot />
    </TabsRoot>
</template>
