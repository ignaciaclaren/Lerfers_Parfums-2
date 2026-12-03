<script setup lang="ts">
import { useToast } from '~/composables/useToast'
const { toasts, cerrar } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed top-4 right-4 z-[100] flex w-80 flex-col gap-2">
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-4 opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="translate-x-4 opacity-0"
    >
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex items-start gap-2 rounded-xl border p-3 shadow-lg"
        :class="t.tipo === 'exito'
          ? 'border-green-200 bg-green-50 text-green-800'
          : 'border-red-200 bg-red-50 text-red-800'"
      >
        <span class="text-sm">{{ t.tipo === 'exito' ? '✅' : '❌' }}</span>
        <p class="flex-1 text-sm leading-snug">{{ t.mensaje }}</p>
        <button class="text-sm opacity-50 transition hover:opacity-100" @click="cerrar(t.id)">
          ✕
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>