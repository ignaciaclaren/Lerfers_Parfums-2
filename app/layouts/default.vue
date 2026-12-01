<script setup>
// Navbar y Footer viven en layouts/, no en components/, así que se importan explícito
import Navbar from './navbar.vue'
import Footer from './footer.vue'
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] text-[#171717]">

    <!-- Navbar: en él viven el carrito (lleva al pedido) y los botones de sesión -->
    <Navbar />

    <main>
      <slot />
    </main>

    <Footer />

  </div>
</template>