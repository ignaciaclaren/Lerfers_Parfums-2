export default defineNuxtRouteMiddleware(async (to, from) => {
  // Verificamos la sesión actual del usuario
  const { loggedIn, user } = useUserSession()

  // Si intenta entrar a una ruta de admin y no ha iniciado sesión o no es admin
  if (to.path.startsWith('/admin')) {
    if (!loggedIn.value || (user.value as any)?.tipo !== 'admin') {
      return navigateTo('/login')
    }
  }
})