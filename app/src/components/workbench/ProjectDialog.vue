<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { PROJECT_NAME_MAX_LENGTH } from '@/lib/workspace-api'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog'
import { tApp } from '@/locales/app-text'

const props = defineProps<{
    open: boolean
    mode: 'create' | 'rename'
    initialName: string
    saving: boolean
    errorMessage: string | null
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    submit: [name: string]
}>()

const openModel = computed({
    get: () => props.open,
    set: (value: boolean) => emit('update:open', value)
})

const name = ref('')
const nameError = ref<string | null>(null)

watch(
    () => props.open,
    (open) => {
        if (!open) return
        name.value = props.mode === 'rename' ? props.initialName : ''
        nameError.value = null
    }
)

const submit = () => {
    const trimmed = name.value.trim()
    if (!trimmed) {
        nameError.value = tApp('workbench.project.nameRequired')
        return
    }
    if (trimmed.length > PROJECT_NAME_MAX_LENGTH) {
        nameError.value = tApp('workbench.project.nameTooLong')
        return
    }
    nameError.value = null
    emit('submit', trimmed)
}
</script>

<template>
    <Dialog v-model:open="openModel">
        <DialogContent class="max-w-sm">
            <DialogHeader>
                <DialogTitle>
                    {{
                        props.mode === 'rename'
                            ? tApp('workbench.project.rename')
                            : tApp('workbench.project.new')
                    }}
                </DialogTitle>
            </DialogHeader>

            <Alert v-if="props.errorMessage" variant="error" role="alert">
                {{ props.errorMessage }}
            </Alert>

            <form class="grid gap-4" @submit.prevent="submit">
                <div class="grid gap-1.5">
                    <Label for="project-name">{{ tApp('workbench.project.namePlaceholder') }}</Label>
                    <Input
                        id="project-name"
                        v-model="name"
                        :maxlength="PROJECT_NAME_MAX_LENGTH"
                        :placeholder="tApp('workbench.project.namePlaceholder')"
                        :aria-invalid="nameError ? true : undefined"
                        autofocus
                    />
                    <p v-if="nameError" class="text-xs text-destructive">{{ nameError }}</p>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" @click="openModel = false">
                        {{ tApp('common.cancel') }}
                    </Button>
                    <Button type="submit" :disabled="props.saving">
                        {{ props.saving ? tApp('common.saving') : tApp('common.save') }}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
</template>
