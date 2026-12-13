<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { X } from '@lucide/vue'
import { t } from '../i18n'
defineProps<{ title: string }>()
defineEmits(['close'])
const box = ref<HTMLDialogElement>()
onMounted(() => box.value?.showModal())
</script>
<template>
  <dialog ref="box" :aria-label="title" @close="$emit('close')" @click.self="box?.close()">
    <div class="stack p-6">
      <div class="row spread">
        <h3>{{ title }}</h3>
        <button class="icon" :aria-label="t('关闭', 'Close')" @click="box?.close()"><X /></button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
