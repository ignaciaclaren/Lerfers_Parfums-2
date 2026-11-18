<template>

  <div>

    <!-- HERO -->

    <section class="bg-[#171717]">

      <div class="mx-auto flex min-h-[650px] max-w-7xl items-center px-6">

        <div class="max-w-2xl">

          <p class="text-[10px] uppercase tracking-[0.5em] text-[#B89A62]">
            LEFER'S PARFUMS
          </p>

          <h1 class="mt-7 text-5xl font-light leading-[1.1] tracking-tight text-white md:text-7xl">
            Una fragancia
            <span class="block text-[#BDB9B0]">
              que hable de ti.
            </span>
          </h1>

          <p class="mt-8 max-w-lg text-sm leading-7 text-[#AAA69F]">
            Descubre nuestra selección de perfumes y encuentra
            una fragancia que acompañe tu estilo.
          </p>

          <div class="mt-10 flex gap-4">

            <NuxtLink
              to="/catalogo"
              class="bg-white px-7 py-4 text-[10px] uppercase tracking-[0.2em] text-[#171717] transition hover:bg-[#B89A62] hover:text-white"
            >
              Ver catálogo
            </NuxtLink>

            <NuxtLink
              to="/registro"
              class="border border-[#66615A] px-7 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:border-white"
            >
              Crear cuenta
            </NuxtLink>

          </div>

        </div>

      </div>

    </section>


    <!-- COLECCIONES -->

    <section class="bg-[#F7F5F0] px-6 py-24">

      <div class="mx-auto max-w-7xl">

        <div class="mb-14">

          <p class="text-[10px] uppercase tracking-[0.4em] text-[#92713A]">
            Colecciones
          </p>

          <h2 class="mt-4 text-4xl font-light text-[#171717]">
            Encuentra tu fragancia
          </h2>

        </div>


        <div class="grid md:grid-cols-2">

          <!-- HOMBRE -->

          <NuxtLink
            to="/catalogo?sexo=hombre"
            class="group flex min-h-[400px] items-end bg-[#202020] p-10 transition hover:bg-[#282828]"
          >

            <div>

              <p class="text-[10px] uppercase tracking-[0.35em] text-[#B89A62]">
                Colección
              </p>

              <h3 class="mt-4 text-4xl font-light text-white">
                Hombre
              </h3>

              <p class="mt-5 max-w-sm text-sm leading-6 text-[#A8A39A]">
                Fragancias intensas, elegantes y sofisticadas.
              </p>

              <div class="mt-8 text-[10px] uppercase tracking-[0.2em] text-white">
                Explorar →
              </div>

            </div>

          </NuxtLink>


          <!-- MUJER -->

          <NuxtLink
            to="/catalogo?sexo=mujer"
            class="group flex min-h-[400px] items-end bg-[#E8E0D5] p-10 transition hover:bg-[#DDD3C5]"
          >

            <div>

              <p class="text-[10px] uppercase tracking-[0.35em] text-[#92713A]">
                Colección
              </p>

              <h3 class="mt-4 text-4xl font-light text-[#171717]">
                Mujer
              </h3>

              <p class="mt-5 max-w-sm text-sm leading-6 text-[#5F5951]">
                Fragancias delicadas, elegantes y memorables.
              </p>

              <div class="mt-8 text-[10px] uppercase tracking-[0.2em] text-[#171717]">
                Explorar →
              </div>

            </div>

          </NuxtLink>

        </div>

      </div>

    </section>


    <!-- TEXTO FINAL -->

    <section class="bg-white px-6 py-28">

      <div class="mx-auto max-w-2xl text-center">

        <p class="text-[10px] uppercase tracking-[0.4em] text-[#92713A]">
          Lefer's Parfums
        </p>

        <h2 class="mt-5 text-4xl font-light">
          Descubre tu próximo aroma.
        </h2>

        <p class="mt-6 text-sm leading-7 text-[#77716A]">
          Explora nuestras familias aromáticas y encuentra
          una fragancia para cada ocasión.
        </p>

        <NuxtLink
          to="/catalogo"
          class="mt-8 inline-block border-b border-[#92713A] pb-2 text-[10px] uppercase tracking-[0.2em] text-[#171717]"
        >
          Ver catálogo
        </NuxtLink>

      </div>

    </section>

  </div>

</template>