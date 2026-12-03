// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', 'nuxt-auth-utils'],
  imports: {
    imports: [
      // Nuestro app/composables/useToast.ts es el dueño de este nombre.
      // @nuxt/ui registra un useToast homónimo (vue-toastification) que
      // envenena los tipos en VS Code; le damos prioridad máxima al nuestro.
      { name: 'useToast', from: '~/composables/useToast', priority: 10 }
    ]
  },
  css: ['~/assets/css/main.css'],
})