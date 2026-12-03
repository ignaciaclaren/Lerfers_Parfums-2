<script setup>
import { ref } from 'vue'

const rut = ref('')
const password = ref('')
const errorMessage = ref('')

const router = useRouter()

// El estado de sesión compartido (el mismo del navbar).
// fetch: re-pregunta al servidor "¿quién soy?" y actualiza a Vue
const { fetch: refreshSession } = useUserSession()

const handleLogin = async () => {
  errorMessage.value = ''

  try {
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        rut: rut.value,
        password: password.value
      }
    })

    if (response.ok) {
      // 1. Primero actualizamos la memoria de Vue con la nueva sesión
      await refreshSession()

      // 2. Recién ahora redirigimos: el navbar y el catálogo
      //    ya saben que estás logueada
      router.push(response.redirect || '/catalogo')
    }
  } catch (error) {
    errorMessage.value = error.data?.message || 'Error al iniciar sesión'
  }
}
</script>


<template>
  <div class="min-h-screen bg-[#f8f6f1] text-zinc-900">

    <div class="grid min-h-screen lg:grid-cols-2">

      <!-- LADO IZQUIERDO -->
      <div class="relative hidden overflow-hidden bg-zinc-950 lg:flex">

        <!-- Decoración -->
        <div class="absolute left-12 top-12 h-24 w-24 border border-amber-700/30"></div>
        <div class="absolute bottom-12 right-12 h-32 w-32 border border-amber-700/20"></div>

        <div class="relative z-10 flex w-full items-center justify-center p-16">

          <div class="max-w-md text-center">

            <p class="mb-6 text-xs uppercase tracking-[0.5em] text-amber-600">
              Lefer's
            </p>

            <h1 class="text-5xl font-light tracking-[0.15em] text-white">
              PARFUMS
            </h1>

            <div class="mx-auto my-8 h-px w-16 bg-amber-700"></div>

            <p class="text-sm leading-7 tracking-wide text-zinc-400">
              Descubre una colección de fragancias
              seleccionadas para acompañar cada momento.
            </p>

          </div>

        </div>
      </div>


      <!-- LADO DERECHO -->
      <div class="flex items-center justify-center px-6 py-16">

        <div class="w-full max-w-md">

          <BotonVolver texto="Volver al inicio" />

          <!-- Logo móvil -->
          <div class="mb-12 text-center lg:hidden">
            <p class="text-xs uppercase tracking-[0.4em] text-amber-700">
              Lefer's Parfums
            </p>
          </div>


          <!-- TÍTULO -->
          <div class="mb-10">

            <p class="mb-3 text-xs uppercase tracking-[0.3em] text-amber-700">
              Cuenta
            </p>

            <h2 class="text-4xl font-light tracking-tight">
              Bienvenido
            </h2>

            <p class="mt-4 text-sm leading-6 text-zinc-500">
              Ingresa tus datos para acceder a tu cuenta.
            </p>

          </div>


          <!-- FORMULARIO -->
          <form @submit.prevent="handleLogin" class="space-y-7">

            <!-- RUT -->
            <div>

              <label
                for="rut"
                class="mb-2 block text-xs font-medium uppercase tracking-widest text-zinc-600"
              >
                RUT
              </label>

              <input
                id="rut"
                v-model="rut"
                type="text"
                placeholder="12.345.678-9"
                required
                class="w-full border-0 border-b border-zinc-300 bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-amber-700"
              />

            </div>


            <!-- CONTRASEÑA -->
            <div>

              <label
                for="password"
                class="mb-2 block text-xs font-medium uppercase tracking-widest text-zinc-600"
              >
                Contraseña
              </label>

              <input
                id="password"
                v-model="password"
                type="password"
                placeholder="••••••••"
                required
                class="w-full border-0 border-b border-zinc-300 bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-amber-700"
              />

            </div>

            <!-- MENSAJE DE ERROR -->
            <div v-if="errorMessage" class="text-red-600 text-xs tracking-wide">
              {{ errorMessage }}
            </div>


            <!-- BOTÓN -->
            <button
              type="submit"
              class="mt-4 w-full bg-zinc-950 px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-amber-800"
            >
              Iniciar sesión
            </button>

          </form>


          <!-- REGISTRO -->
          <div class="mt-10 text-center">

            <p class="text-sm text-zinc-500">
              ¿Aún no tienes una cuenta?
            </p>

            <NuxtLink
              to="/registro"
              class="mt-2 inline-block text-sm font-medium text-zinc-900 underline decoration-amber-700 underline-offset-4 transition hover:text-amber-700"
            >
              Crear una cuenta
            </NuxtLink>

          </div>

        </div>

      </div>

    </div>

  </div>
</template>