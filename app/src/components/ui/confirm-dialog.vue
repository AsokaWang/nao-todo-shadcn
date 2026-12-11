<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { useFocusTrap } from '@/composables/use-focus-trap'

const props = defineProps<{
    title: string
    message: string
    confirmLabel: string
    cancelLabel: string
    busy?: boolean
}>()

const emit = defineEmits<{ (event: 'confirm'): void; (event: 'cancel'): void }>()

const dialogRef = ref<HTMLElement | null>(null)
useFocusTrap(dialogRef, { onClose: () => emit('cancel') })
</script>

<template>
    <div
        class="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        @click.self="emit('cancel')"
    >
        <section
            ref="dialogRef"
            tabindex="-1"
            class="w-full max-w-sm rounded-lg border bg-card p-4 shadow-[0_16px_40px_rgb(0_0_0/16%)] focus:outline-none"
        >
            <h2 id="confirm-dialog-title" class="text-base font-semibold">{{ props.title }}</h2>
            <p class="mt-2 text-sm text-muted-foreground">{{ props.message }}</p>
            <div class="mt-4 flex justify-end gap-2">
                <Button variant="outline" size="sm" :disabled="props.busy" @click="emit('cancel')">
                    {{ props.cancelLabel }}
                </Button>
                <Button
                    size="sm"
                    :disabled="props.busy"
                    :aria-busy="props.busy"
                    @click="emit('confirm')"
                >
                    {{ props.confirmLabel }}
                </Button>
            </div>
        </section>
    </div>
</template>
