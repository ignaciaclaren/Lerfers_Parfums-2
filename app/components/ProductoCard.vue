<script setup lang="ts">

defineProps<{
  nombre: string
  precio: number
  sexo: string
  categorias: string[]
}>()

</script>


<template>

  <article class="group">

    <!-- ÁREA VISUAL -->

    <div class="relative flex aspect-[4/5] items-end overflow-hidden bg-[#EAE5DC] p-7">

      <div class="absolute right-6 top-6 text-[9px] uppercase tracking-[0.2em] text-[#92713A]">
        {{ sexo }}
      </div>

      <div>

        <p class="text-[9px] uppercase tracking-[0.35em] text-[#92713A]">
          LEFER'S
        </p>

        <p class="mt-2 text-2xl font-light tracking-[0.15em] text-[#24211E]">
          PARFUMS
        </p>

      </div>

      <div class="absolute inset-0 border border-transparent transition duration-300 group-hover:border-[#92713A]/50"></div>

    </div>


    <!-- INFORMACIÓN -->

    <div class="pt-5">

      <h3 class="text-[16px] font-normal text-[#171717]">
        {{ nombre }}
      </h3>

      <div class="mt-2 flex flex-wrap gap-x-2">

        <span
          v-for="categoria in categorias"
          :key="categoria"
          class="text-[10px] uppercase tracking-[0.12em] text-[#8A847C]"
        >
          {{ categoria }}
        </span>

      </div>

      <p class="mt-4 text-sm text-[#171717]">
        ${{ precio.toLocaleString('es-CL') }}
      </p>

    </div>

  </article>

</template>