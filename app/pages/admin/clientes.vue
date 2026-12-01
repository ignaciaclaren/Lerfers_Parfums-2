<script setup lang="ts">

definePageMeta({
  layout: 'admin',
  middleware: ['auth']
})

interface Cliente {
  rut: string
  nombre: string
  telefono: string
  correo: string
  estado: 'Al día' | 'Deudor'
}

// DATOS MOCK — solo front-end. El siguiente paso es conectar la API real.
// Son los mismos clientes de los pedidos (/admin/pedidos), 2 de ellos deudores.
const clientes: Cliente[] = [
  {
    rut: '12.845.312-4',
    nombre: 'Camila Rojas',
    telefono: '+56 9 8452 1234',
    correo: 'camila.rojas@gmail.com',
    estado: 'Al día'
  },
  {
    rut: '16.204.785-K',
    nombre: 'Matías Fuentes',
    telefono: '+56 9 7218 5690',
    correo: 'matias.fuentes@gmail.com',
    estado: 'Deudor'
  },
  {
    rut: '19.376.204-7',
    nombre: 'Valentina Muñoz',
    telefono: '+56 9 9310 4457',
    correo: 'valentina.munoz@gmail.com',
    estado: 'Al día'
  },
  {
    rut: '15.938.471-2',
    nombre: 'Sebastián Carrasco',
    telefono: '+56 9 6642 0981',
    correo: 'sebastian.carrasco@gmail.com',
    estado: 'Deudor'
  },
  {
    rut: '13.562.897-5',
    nombre: 'Fernanda Herrera',
    telefono: '+56 9 8875 3342',
    correo: 'fernanda.herrera@gmail.com',
    estado: 'Al día'
  },
  {
    rut: '18.745.123-9',
    nombre: 'Ignacio Salazar',
    telefono: '+56 9 5421 7786',
    correo: 'ignacio.salazar@gmail.com',
    estado: 'Al día'
  }
]

const clasesEstado: Record<Cliente['estado'], string> = {
  'Al día': 'bg-green-50 text-green-700',
  'Deudor': 'bg-red-50 text-red-700'
}

const busqueda = ref('')
const filtroEstado = ref<'Todos' | Cliente['estado']>('Todos')

const clientesFiltrados = computed(() => {
  return clientes.filter(cliente => {
    const coincideBusqueda =
      cliente.nombre.toLowerCase().includes(busqueda.value.toLowerCase()) ||
      cliente.rut.toLowerCase().includes(busqueda.value.toLowerCase())

    const coincideEstado =
      filtroEstado.value === 'Todos' ||
      cliente.estado === filtroEstado.value

    return coincideBusqueda && coincideEstado
  })
})

const router = useRouter()

function irAFicha(rut: string) {
  router.push(`/admin/clientes/${rut}`)
}

</script>


<template>

  <div class="mx-auto max-w-6xl space-y-10">

    <!-- ENCABEZADO -->

    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

      <div>

        <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
          Gestión
        </p>

        <h2 class="text-3xl font-light mt-2 text-gray-900">
          Clientes
        </h2>

        <p class="text-gray-600 mt-2">
          Administra los clientes y su estado de cuenta.
        </p>

      </div>

    </div>


    <!-- FILTROS -->

    <div class="bg-white border border-black/5 rounded-xl p-5 shadow-sm">

      <div class="flex flex-col md:flex-row gap-4">

        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar por nombre o RUT..."
          class="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#A08B63]"
        />

        <div class="flex gap-2">

          <button
            @click="filtroEstado = 'Todos'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'Todos'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Todos
          </button>

          <button
            @click="filtroEstado = 'Al día'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'Al día'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Al día
          </button>

          <button
            @click="filtroEstado = 'Deudor'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'Deudor'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Deudores
          </button>

        </div>

      </div>

    </div>


    <!-- TABLA -->

    <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

      <div class="overflow-x-auto">

        <table class="w-full">

          <thead class="bg-[#FAF9F6] border-b border-black/5">

            <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">

              <th class="px-6 py-4">RUT</th>
              <th class="px-6 py-4">Cliente</th>
              <th class="px-6 py-4">Teléfono</th>
              <th class="px-6 py-4">Correo</th>
              <th class="px-6 py-4">Estado</th>

            </tr>

          </thead>


          <tbody class="divide-y divide-black/5">

            <tr
              v-for="cliente in clientesFiltrados"
              :key="cliente.rut"
              class="hover:bg-[#FAF9F6] transition cursor-pointer"
              @click="irAFicha(cliente.rut)"
            >

              <td class="px-6 py-5 text-sm text-gray-600 font-medium">
                {{ cliente.rut }}
              </td>


              <td class="px-6 py-5 text-sm text-gray-900 font-medium">
                {{ cliente.nombre }}
              </td>


              <td class="px-6 py-5 text-sm text-gray-700">
                {{ cliente.telefono }}
              </td>


              <td class="px-6 py-5 text-sm text-gray-700">
                {{ cliente.correo }}
              </td>


              <td class="px-6 py-5">

                <span
                  :class="[
                    'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                    clasesEstado[cliente.estado]
                  ]"
                >
                  {{ cliente.estado }}
                </span>

              </td>

            </tr>

            <tr v-if="clientesFiltrados.length === 0">

              <td
                colspan="5"
                class="px-6 py-12 text-center text-gray-500"
              >
                No se encontraron clientes.
              </td>

            </tr>

          </tbody>

        </table>

      </div>

    </div>

  </div>

</template>
