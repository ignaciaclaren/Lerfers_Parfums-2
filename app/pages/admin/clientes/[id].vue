<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['auth'] })

interface PedidoCliente {
  id: number
  numero: string
  fecha: string
  estado: 'pendiente' | 'en proceso' | 'entregado'
  total: number
}

interface Cliente {
  rut: string
  nombre: string
  telefono: string
  correo: string
  estado: 'Al día' | 'Deudor'
  pedidos: PedidoCliente[]
}

// Conexión a la API real: el RUT del cliente viene en la URL
// (ej: /admin/clientes/88888888-8 → route.params.id es "88888888-8")
const route = useRoute()
const { data: cliente } = await useFetch<Cliente>(
  `/api/admin/clientes/${route.params.id}`
)

const clasesEstadoCliente: Record<Cliente['estado'], string> = {
  'Al día': 'bg-green-50 text-green-700',
  'Deudor': 'bg-red-50 text-red-700'
}

const clasesEstadoPedido: Record<PedidoCliente['estado'], string> = {
  pendiente: 'bg-gray-100 text-gray-600',
  'en proceso': 'bg-amber-50 text-amber-700',
  entregado: 'bg-green-50 text-green-700'
}

const etiquetaEstadoPedido: Record<PedidoCliente['estado'], string> = {
  pendiente: 'Pendiente',
  'en proceso': 'En proceso',
  entregado: 'Entregado'
}

const router = useRouter()

function irAPedido(id: number) {
  router.push(`/admin/pedidos/${id}`)
}

// ===== ELIMINAR CLIENTE (tareita 5 resucitada, con estilo tareita 3) =====

// Banner de resultado: verde si salió bien, ROJO si la BD rechazó
const mensajeResultado = ref('')
const tipoMensaje = ref<'exito' | 'error'>('exito')

// Interruptor del cuadradito y el candadito de "está trabajando..."
const mostrarModalEliminar = ref(false)
const cargandoEliminacion = ref(false)

// Solo se puede borrar si no tiene pedidos (sin pedidos = sin deuda)
const puedeEliminar = computed(() =>
  cliente.value?.estado === 'Al día' && (cliente.value?.pedidos?.length ?? 0) === 0
)

function pedirConfirmacion() {
  mostrarModalEliminar.value = true
}

async function confirmarEliminacion() {
  if (!cliente.value) return
  cargandoEliminacion.value = true

  try {
    await $fetch(`/api/admin/clientes/${cliente.value.rut}`, { method: 'DELETE' })

    mensajeResultado.value = ''
    mostrarModalEliminar.value = false
    router.push('/admin/clientes')
  } catch (error: any) {
    // La BD dijo que no (u otro error): banner ROJO
    mensajeResultado.value =
      error?.data?.statusMessage || 'No se pudo eliminar el cliente.'
    tipoMensaje.value = 'error'
    mostrarModalEliminar.value = false
  } finally {
    cargandoEliminacion.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-10">

    <!-- VOLVER -->
    <BotonVolver texto="Volver" ruta-fallback="/admin/clientes" />

    <!-- MENSAJE DE RESULTADO: verde éxito / ROJO error (tareita 3) -->
    <div
      v-if="mensajeResultado"
      :class="[
        'flex items-center justify-between gap-4 rounded-xl border p-4 shadow-sm',
        tipoMensaje === 'exito'
          ? 'border-green-200 bg-green-50'
          : 'border-red-200 bg-red-50'
      ]"
    >
      <p
        :class="[
          'text-sm font-medium',
          tipoMensaje === 'exito' ? 'text-green-700' : 'text-red-600'
        ]"
      >
        {{ mensajeResultado }}
      </p>
      <button
        type="button"
        :class="[
          'transition',
          tipoMensaje === 'exito'
            ? 'text-green-600 hover:text-green-800'
            : 'text-red-500 hover:text-red-700'
        ]"
        @click="mensajeResultado = ''"
      >
        ✕
      </button>
    </div>

    <!-- NO ENCONTRADO -->
    <div
      v-if="!cliente"
      class="bg-white border border-black/5 rounded-xl p-10 shadow-sm text-center"
    >
      <p class="text-lg font-medium text-gray-900">
        Cliente no encontrado
      </p>
      <p class="text-sm text-gray-500 mt-2">
        No existe un cliente con ese RUT.
      </p>
    </div>

    <template v-else>

      <!-- ENCABEZADO -->
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
            Gestión
          </p>
          <h2 class="text-3xl font-light mt-2 text-gray-900">
            {{ cliente.nombre }}
          </h2>
          <p class="text-gray-600 mt-2">
            Ficha del cliente y su historial de pedidos.
          </p>
        </div>
        <span
          :class="[
            'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
            clasesEstadoCliente[cliente.estado]
          ]"
        >
          {{ cliente.estado }}
        </span>
      </div>

      <!-- DATOS DEL CLIENTE -->
      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
        <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
          <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">
            Datos del cliente
          </p>
        </div>
        <div class="px-6 py-5 grid gap-5 md:grid-cols-2">
          <div>
            <p class="text-xs text-gray-500">Nombre</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.nombre }}
            </p>
          </div>
          <div>
            <p class="text-xs text-gray-500">RUT</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.rut }}
            </p>
          </div>
          <div>
            <p class="text-xs text-gray-500">Teléfono</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.telefono }}
            </p>
          </div>
          <div>
            <p class="text-xs text-gray-500">Correo</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.correo }}
            </p>
          </div>
        </div>
      </div>

      <!-- HISTORIAL DE PEDIDOS -->
      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-[#FAF9F6] border-b border-black/5">
              <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">
                <th class="px-6 py-4">Nº Pedido</th>
                <th class="px-6 py-4">Fecha</th>
                <th class="px-6 py-4">Estado</th>
                <th class="px-6 py-4">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/5">
              <tr
                v-for="pedido in cliente.pedidos"
                :key="pedido.id"
                class="hover:bg-[#FAF9F6] transition cursor-pointer"
                @click="irAPedido(pedido.id)"
              >
                <td class="px-6 py-5 text-sm font-medium text-gray-900">
                  #{{ pedido.numero }}
                </td>
                <td class="px-6 py-5 text-sm text-gray-700">
                  {{ pedido.fecha }}
                </td>
                <td class="px-6 py-5">
                  <span
                    :class="[
                      'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                      clasesEstadoPedido[pedido.estado]
                    ]"
                  >
                    {{ etiquetaEstadoPedido[pedido.estado] }}
                  </span>
                </td>
                <td class="px-6 py-5 text-sm font-semibold text-gray-900">
                  ${{ pedido.total.toLocaleString('es-CL') }}
                </td>
              </tr>
              <tr v-if="cliente.pedidos.length === 0">
                <td
                  colspan="4"
                  class="px-6 py-12 text-center text-gray-500"
                >
                  Sin pedidos registrados.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ZONA DE ELIMINACIÓN (botón que SE VE clickeable, tareita 3) -->
      <div
        v-if="puedeEliminar"
        class="bg-white border border-red-200 rounded-xl overflow-hidden shadow-sm"
      >
        <div class="border-b border-red-100 bg-red-50 px-6 py-4">
          <p class="text-xs uppercase tracking-wider text-red-700 font-semibold">
            Zona de eliminación
          </p>
        </div>
        <div class="px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <p class="text-sm text-gray-600">
            Elimina este cliente de forma permanente. Es posible porque no tiene pedidos ni deuda.
          </p>
          <button
            type="button"
            class="shrink-0 rounded-lg border border-red-300 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-red-600 transition hover:bg-red-600 hover:text-white"
            @click="pedirConfirmacion"
          >
            Eliminar cliente
          </button>
        </div>
      </div>
      <div v-else class="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm flex items-start gap-2">
        <span class="text-sm">🚫</span>
        <p class="text-xs text-red-800">
          Este cliente no se puede eliminar porque tiene pedidos (o deuda) asociados.
        </p>
      </div>

    </template>

    <!-- CUADRADITO: confirmar eliminación -->
    <div
      v-if="mostrarModalEliminar"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      @click.self="mostrarModalEliminar = false"
    >
      <div class="w-full max-w-sm bg-white p-8 text-center shadow-xl">
        <p class="text-sm font-medium text-gray-900">
          ¿Eliminar a {{ cliente?.nombre }}?
        </p>
        <p class="mt-2 text-xs text-gray-500">
          Esta acción no se puede deshacer.
        </p>
        <div class="mt-6 flex flex-col gap-3">
          <button
            type="button"
            :disabled="cargandoEliminacion"
            class="bg-red-600 px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-red-800 disabled:opacity-50"
            @click="confirmarEliminacion"
          >
            {{ cargandoEliminacion ? 'Eliminando...' : 'Sí, eliminar' }}
          </button>
          <button
            type="button"
            class="text-xs text-zinc-400 underline-offset-4 hover:underline"
            @click="mostrarModalEliminar = false"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>

  </div>
</template>