<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { tApp } from '@/locales/app-text'

const props = defineProps<{ message?: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
    <div class="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center" role="alert">
        <AlertTriangle class="size-10 text-muted-foreground" aria-hidden="true" />
        <p class="text-sm font-medium">{{ tApp('common.loadFailed') }}</p>
        <p v-if="props.message" class="max-w-sm text-xs text-muted-foreground">
            {{ props.message }}
        </p>
        <Button variant="outline" size="sm" class="mt-2" @click="emit('retry')">
            {{ tApp('common.retry') }}
        </Button>
    </div>
</template>
