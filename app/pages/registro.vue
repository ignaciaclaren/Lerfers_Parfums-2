<script setup lang="ts">
const toast = useToast()
import { ref, computed } from 'vue'

const router = useRouter()

const rut = ref('')
const nombre = ref('')
const celular = ref('')
const correo = ref('')
const password = ref('')
const errorMessage = ref('')
const cargando = ref(false)

// Solo dígitos en el celular: se dispara al escribir
function filtrarCelular() {
  celular.value = celular.value.replace(/[^0-9]/g, '')
}

// Celular válido: 9 dígitos que parten con 9 (el "+56" va fijo fuera)
const celularValido = computed(() => /^9\d{8}$/.test(celular.value))

const manejarRegistro = async () => {
  errorMessage.value = ''

  // Validación del celular antes de enviar
  if (!celularValido.value) {
    errorMessage.value = 'Ingresa un celular válido: 9 dígitos, ejemplo 912345678.'
    return
  }

  cargando.value = true

  try {
    const res = await $fetch<any>('/api/auth/registro', {
      method: 'POST',
      body: {
        rut: rut.value,
        nombre: nombre.value,
        celular: `+56 ${celular.value}`,
        correo: correo.value,
        password: password.value
      }
    })

    if (res.success) {
      toast.exito('¡Cuenta creada con éxito! Ahora puedes iniciar sesión.')
      router.push('/login')
    }
  } catch (error: any) {
    errorMessage.value = error.data?.statusMessage || 'Error al registrar la cuenta.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-20">

    <div class="w-full max-w-lg">

      <BotonVolver texto="Volver al inicio" />

      <div class="mb-10 text-center">

        <p class="mb-3 text-xs uppercase tracking-[0.3em] text-amber-700">
          Lefer's Parfums
        </p>

        <h1 class="text-4xl font-light">
          Crear una cuenta
        </h1>

        <p class="mt-4 text-sm text-zinc-500">
          Regístrate para comenzar a realizar tus pedidos.
        </p>

      </div>

      <form @submit.prevent="manejarRegistro" class="space-y-6 bg-white p-8 shadow-sm ring-1 ring-zinc-200">

        <div class="grid gap-6 md:grid-cols-2">

          <div>
            <label class="mb-2 block text-xs uppercase tracking-widest text-zinc-600">
              RUT
            </label>

            <input
              v-model="rut"
              type="text"
              required
              placeholder="12.345.678-9"
              class="w-full border-b border-zinc-300 bg-transparent px-0 py-3 text-sm outline-none focus:border-amber-700"
            />
          </div>

          <div>
            <label class="mb-2 block text-xs uppercase tracking-widest text-zinc-600">
              Nombre
            </label>

            <input
              v-model="nombre"
              type="text"
              required
              placeholder="Nombre completo"
              class="w-full border-b border-zinc-300 bg-transparent px-0 py-3 text-sm outline-none focus:border-amber-700"
            />
          </div>

        </div>

        <!-- CELULAR: el +56 flota fijo, el usuario escribe los 9 dígitos -->
        <div>
          <label class="mb-2 block text-xs uppercase tracking-widest text-zinc-600">
            Celular
          </label>

          <div class="relative">
            <span class="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-sm text-zinc-500 select-none">
              +56
            </span>

            <input
              v-model="celular"
              @input="filtrarCelular"
              type="tel"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="9"
              required
              placeholder="9 1234 5678"
              class="w-full border-b border-zinc-300 bg-transparent px-0 py-3 pl-10 text-sm outline-none focus:border-amber-700"
            />
          </div>

          <p v-if="celular && !celularValido" class="mt-2 text-xs text-red-600">
            Ingresa los 9 dígitos de tu celular (parte con 9).
          </p>
        </div>

        <div>
          <label class="mb-2 block text-xs uppercase tracking-widest text-zinc-600">
            Correo electrónico
          </label>

          <input
            v-model="correo"
            type="email"
            required
            placeholder="correo@ejemplo.com"
            class="w-full border-b border-zinc-300 bg-transparent px-0 py-3 text-sm outline-none focus:border-amber-700"
          />
        </div>

        <div>
          <label class="mb-2 block text-xs uppercase tracking-widest text-zinc-600">
            Contraseña
          </label>

          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full border-b border-zinc-300 bg-transparent px-0 py-3 text-sm outline-none focus:border-amber-700"
          />
        </div>

        <!-- Mensaje de error si falla -->
        <div v-if="errorMessage" class="text-xs text-red-600">
          {{ errorMessage }}
        </div>

        <button
          type="submit"
          :disabled="cargando"
          class="w-full bg-zinc-950 px-6 py-4 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-amber-800 disabled:opacity-50"
        >
          {{ cargando ? 'Registrando...' : 'Registrarse' }}
        </button>

      </form>

      <p class="mt-6 text-center text-sm text-zinc-500">

        ¿Ya tienes una cuenta?

        <NuxtLink
          to="/login"
          class="text-zinc-900 underline decoration-amber-700 underline-offset-4 hover:text-amber-700"
        >
          Iniciar sesión
        </NuxtLink>

      </p>

    </div>

  </div>
</template>