<script setup lang="ts">
// Botón reutilizable para volver atrás.
// Si hay historial de navegación, retrocede a la página anterior.
// Si no lo hay (entraron directo por URL), va a la ruta de respaldo.
// Nuxt lo auto-importa: se usa como <BotonVolver /> en cualquier página.

const props = withDefaults(
  defineProps<{
    texto?: string
    rutaFallback?: string
  }>(),
  {
    texto: 'Volver',
    rutaFallback: '/'
  }
)

const router = useRouter()

function volver() {
  // vue-router deja la ruta anterior en history.state.back
  if (window.history.state?.back != null) {
    router.back()
  } else {
    router.push(props.rutaFallback)
  }
}
</script>

<template>
  <button
    type="button"
    @click="volver"
    class="group inline-flex cursor-pointer items-center gap-2 text-xs uppercase tracking-[0.15em] text-zinc-500 transition hover:text-amber-700"
  >
    <span
      class="transition-transform duration-200 group-hover:-translate-x-1"
      aria-hidden="true"
    >
      ←
    </span>
    {{ texto }}
  </button>
</template>
