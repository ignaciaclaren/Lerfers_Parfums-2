<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: ['auth']
})

interface ItemPedido {
  nombre: string
  cantidad: number
  precio: number
}

interface Abono {
  id: number
  monto: number
  metodo: string
  fecha: string | null
  estado: number
  comprobanteUrl: string | null
}

interface Pedido {
  id: number
  numero: string
  cliente: string
  rut: string
  telefono: string
  fechaEnvio: string
  fechaEnvioFormateada: string
  estado: 'pendiente' | 'en proceso' | 'entregado' | 'cancelado'
  comentario: string | null
  items: ItemPedido[]
  pago: {
    total: number
    pagado: number
    saldo: number
  }
  abonos: Abono[]
}

const toast = useToast()

const route = useRoute()
const router = useRouter()
const idParam = route.params.id

const { data: detalleData, refresh } = await useFetch(`/api/pedidos/${idParam}`)

const estadoEditable = ref<'pendiente' | 'en proceso' | 'entregado' | 'cancelado'>('pendiente')
const fechaEditable = ref('')
const guardando = ref(false)
const cambiandoAbono = ref<number | null>(null)

const pedido = computed<Pedido | null>(() => {
  if (!detalleData.value) return null

  let fechaInput = ''
  if (detalleData.value.fechaEntregaRaw) {
    fechaInput = detalleData.value.fechaEntregaRaw.split('T')[0]
  }

  return {
    id: parseInt(String(idParam).replace('PED-', '')),
    numero: detalleData.value.numero.replace('PED-', ''),
    cliente: detalleData.value.cliente,
    rut: detalleData.value.rut,
    telefono: detalleData.value.telefono,
    fechaEnvio: fechaInput,
    fechaEnvioFormateada: detalleData.value.fechaEntregaRaw,
    estado: detalleData.value.estado.toLowerCase() as 'pendiente' | 'en proceso' | 'entregado' | 'cancelado',
    comentario: detalleData.value.comentario || null,
    items: detalleData.value.productos.map((p: any) => ({
      nombre: p.nombre,
      cantidad: p.cantidad,
      precio: p.precioUnitario
    })),
    pago: detalleData.value.pago || { total: 0, pagado: 0, saldo: 0 },
    abonos: detalleData.value.abonos || []
  }
})

watchEffect(() => {
  if (pedido.value) {
    estadoEditable.value = pedido.value.estado
    fechaEditable.value = pedido.value.fechaEnvio
  }
})

const guardarCambios = async () => {
  if (!pedido.value) return

  guardando.value = true

  const mapeoEstadosReverse: Record<string, number> = {
    'pendiente': 0,
    'en proceso': 1,
    'entregado': 2,
    'cancelado': 3
  }

  try {
    await $fetch(`/api/admin/pedidos/${pedido.value.id}`, {
      method: 'PATCH',
      body: {
        estado: mapeoEstadosReverse[estadoEditable.value],
        fechaEstimadaEntrega: fechaEditable.value ? new Date(fechaEditable.value) : null
      }
    })

    await refresh()
    toast.exito('Cambios guardados correctamente. El cliente ya puede ver el nuevo estado.')
  } catch (error) {
    toast.error('Ocurrió un error al guardar los cambios.')
  } finally {
    guardando.value = false
  }
}

const cambiarEstadoAbono = async (idAbono: number, nuevoEstado: number) => {
  cambiandoAbono.value = idAbono
  try {
    await $fetch(`/api/admin/pagos/${idAbono}`, {
      method: 'PATCH',
      body: { estado: nuevoEstado }
    })
    await refresh()
    toast.exito(nuevoEstado === 1 ? 'Abono aprobado. Ya cuenta como pagado.' : 'Abono rechazado.')
  } catch (error) {
    toast.error('Error al actualizar el estado del abono.')
  } finally {
    cambiandoAbono.value = null
  }
}

const hayCambios = computed(() => {
  if (!pedido.value) return false
  return estadoEditable.value !== pedido.value.estado || fechaEditable.value !== pedido.value.fechaEnvio
})

const clasesEstado: Record<string, string> = {
  pendiente: 'bg-gray-100 text-gray-600',
  'en proceso': 'bg-amber-50 text-amber-700',
  entregado: 'bg-green-50 text-green-700',
  cancelado: 'bg-red-50 text-red-700'
}

const etiquetaEstado: Record<string, string> = {
  pendiente: 'Pendiente',
  'en proceso': 'En proceso',
  entregado: 'Entregado',
  cancelado: 'Cancelado'
}

// ===== EDITAR ABONO (corregir monto y/o estado; los totales se recalculan solos) =====
const abonoEditando = ref<Abono | null>(null)
const editandoAbono = ref(false)
const formularioEdicion = ref({ monto: 0, estado: 0 })

function abrirEdicionAbono(abono: Abono) {
  abonoEditando.value = abono
  formularioEdicion.value = { monto: abono.monto, estado: abono.estado }
}

async function guardarEdicionAbono() {
  if (!abonoEditando.value) return
  editandoAbono.value = true
  try {
    await $fetch(`/api/admin/pagos/${abonoEditando.value.id}`, {
      method: 'PATCH',
      body: {
        monto: Number(formularioEdicion.value.monto),
        estado: Number(formularioEdicion.value.estado)
      }
    })
    toast.exito('Abono actualizado.')
    abonoEditando.value = null
    await refresh()
  } catch (error: any) {
    toast.error(error?.data?.statusMessage || 'No se pudo actualizar el abono.')
  } finally {
    editandoAbono.value = false
  }
}

// ===== ELIMINAR PEDIDO (solo si no tiene pagos; la API responde 409 si tiene) =====
const pedidoAEliminar = ref<Pedido | null>(null)

async function confirmarEliminacion() {
  if (!pedidoAEliminar.value) return

  try {
    await $fetch(`/api/admin/pedidos/PED-${pedidoAEliminar.value.id}`, {
      method: 'DELETE'
    })

    toast.exito('Pedido eliminado exitosamente.')
    pedidoAEliminar.value = null
    router.push('/admin/pedidos')
  } catch (error: any) {
    toast.error(
      error?.data?.statusMessage || 'No se pudo eliminar el pedido.'
    )
    pedidoAEliminar.value = null
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-10 pb-20">
    <BotonVolver texto="Volver" ruta-fallback="/admin/pedidos" />

    <div v-if="!pedido" class="bg-white border border-black/5 rounded-xl p-10 shadow-sm text-center">
      <p class="text-lg font-medium text-gray-900">Pedido no encontrado</p>
      <p class="text-sm text-gray-500 mt-2">No existe un pedido con ese identificador.</p>
    </div>

    <template v-else>
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">Ventas</p>
          <h2 class="text-3xl font-light mt-2 text-gray-900">Pedido #{{ pedido.numero }}</h2>
          <p class="text-gray-600 mt-2">Detalle del pedido de {{ pedido.cliente }}.</p>
        </div>
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="border border-red-200 bg-red-50 text-red-700 rounded-lg px-3 py-1.5 text-xs font-medium transition hover:bg-red-100"
            @click="pedidoAEliminar = pedido"
          >
            Eliminar pedido
          </button>
          <span :class="['inline-flex px-3 py-1 rounded-full text-xs font-semibold', clasesEstado[pedido.estado]]">
            {{ etiquetaEstado[pedido.estado] }}
          </span>
        </div>
      </div>

      <div class="grid gap-6 md:grid-cols-2">
        <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
          <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
            <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">Datos del cliente</p>
          </div>
          <div class="px-6 py-5 space-y-4">
            <div>
              <p class="text-xs text-gray-500">Nombre</p>
              <p class="text-sm text-gray-900 font-medium mt-1">{{ pedido.cliente }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">RUT</p>
              <p class="text-sm text-gray-900 font-medium mt-1">{{ pedido.rut }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Teléfono</p>
              <p class="text-sm text-gray-900 font-medium mt-1">{{ pedido.telefono }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
          <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4 flex justify-between items-center">
            <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">Envío</p>
            <button 
              v-if="hayCambios" 
              @click="guardarCambios" 
              :disabled="guardando"
              class="text-xs bg-[#A08B63] hover:bg-[#8A7753] text-white px-3 py-1.5 rounded-md transition font-medium disabled:opacity-50"
            >
              {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
            </button>
          </div>
          <div class="px-6 py-5 space-y-5">
            <div>
              <label class="block text-xs text-gray-500 mb-1">Fecha estimada de envío</label>
              <input 
                type="date" 
                v-model="fechaEditable"
                class="w-full text-sm text-gray-900 border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#A08B63]"
              />
            </div>
            <div>
              <label class="block text-xs text-gray-500 mb-1">Estado del pedido</label>
              <select 
                v-model="estadoEditable"
                class="w-full text-sm text-gray-900 border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#A08B63]"
              >
                <option value="pendiente">Pendiente</option>
                <option value="en proceso">En proceso</option>
                <option value="entregado">Entregado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div v-if="pedido.comentario" class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
        <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
          <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">Comentario del cliente</p>
        </div>
        <p class="px-6 py-5 text-sm text-gray-700">{{ pedido.comentario }}</p>
      </div>

      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
        <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4 flex justify-between items-center">
          <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">Abonos y Pagos</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 border-b border-black/5">
              <tr class="text-left text-xs uppercase tracking-wider text-gray-500 font-semibold">
                <th class="px-6 py-4">Método</th>
                <th class="px-6 py-4">Monto</th>
                <th class="px-6 py-4">Comprobante</th>
                <th class="px-6 py-4">Estado</th>
                <th class="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/5">
              <tr v-for="abono in pedido.abonos" :key="abono.id" class="hover:bg-[#FAF9F6] transition">
                <td class="px-6 py-4 text-sm text-gray-900">{{ abono.metodo }}</td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900">${{ abono.monto.toLocaleString('es-CL') }}</td>
                <td class="px-6 py-4 text-sm">
                  <a v-if="abono.comprobanteUrl" :href="abono.comprobanteUrl" target="_blank" class="text-[#A08B63] hover:underline font-medium">Ver archivo</a>
                  <span v-else class="text-gray-400">-</span>
                </td>
                <td class="px-6 py-4 text-sm">
                  <span v-if="abono.estado === 0" class="inline-flex px-2 py-1 rounded bg-amber-50 text-amber-700 text-xs font-semibold">Pendiente</span>
                  <span v-else-if="abono.estado === 1" class="inline-flex px-2 py-1 rounded bg-green-50 text-green-700 text-xs font-semibold">Aprobado</span>
                  <span v-else class="inline-flex px-2 py-1 rounded bg-red-50 text-red-700 text-xs font-semibold">Rechazado</span>
                </td>
                <td class="px-6 py-4 text-right space-x-2">
                  <button
                    type="button"
                    @click="abrirEdicionAbono(abono)"
                    class="text-xs border border-gray-300 text-gray-700 px-3 py-1.5 rounded hover:border-[#A08B63] hover:text-black transition font-medium"
                  >
                    Editar
                  </button>
                  <button
                    v-if="abono.estado === 0"
                    @click="cambiarEstadoAbono(abono.id, 1)"
                    :disabled="cambiandoAbono === abono.id"
                    class="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded transition font-medium disabled:opacity-50"
                  >
                    Aprobar
                  </button>
                  <button 
                    v-if="abono.estado === 0"
                    @click="cambiarEstadoAbono(abono.id, 2)"
                    :disabled="cambiandoAbono === abono.id"
                    class="text-xs border border-red-200 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded transition font-medium disabled:opacity-50"
                  >
                    Rechazar
                  </button>
                </td>
              </tr>
              <tr v-if="pedido.abonos.length === 0">
                <td colspan="5" class="px-6 py-8 text-center text-sm text-gray-500">
                  Aún no se han registrado abonos para este pedido.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-black/5 bg-[#FAF9F6] px-6 py-5">
          <div class="text-center md:text-left">
            <p class="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">Total Pedido</p>
            <p class="text-lg font-semibold text-gray-900">${{ pedido.pago.total.toLocaleString('es-CL') }}</p>
          </div>
          <div class="text-center md:text-left">
            <p class="text-xs uppercase tracking-wider text-green-600 font-semibold mb-1">Total Pagado</p>
            <p class="text-lg font-semibold text-green-700">${{ pedido.pago.pagado.toLocaleString('es-CL') }}</p>
          </div>
          <div class="text-center md:text-right">
            <p class="text-xs uppercase tracking-wider text-red-500 font-semibold mb-1">Saldo Pendiente</p>
            <p class="text-xl font-bold text-red-600">${{ pedido.pago.saldo.toLocaleString('es-CL') }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-[#FAF9F6] border-b border-black/5">
              <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">
                <th class="px-6 py-4">Perfume</th>
                <th class="px-6 py-4">Cantidad</th>
                <th class="px-6 py-4">Precio unitario</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/5">
              <tr v-for="item in pedido.items" :key="item.nombre" class="hover:bg-[#FAF9F6] transition">
                <td class="px-6 py-5 text-sm font-medium text-gray-900">{{ item.nombre }}</td>
                <td class="px-6 py-5 text-sm text-gray-700">{{ item.cantidad }}</td>
                <td class="px-6 py-5 text-sm font-semibold text-gray-900">${{ item.precio.toLocaleString('es-CL') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- MODAL: editar abono (monto y estado) -->
    <div
      v-if="abonoEditando"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      @click.self="abonoEditando = null"
    >
      <div class="w-full max-w-sm bg-white p-8 shadow-xl">
        <p class="text-sm font-medium text-gray-900">
          Editar abono #{{ abonoEditando.id }}
        </p>
        <p class="mt-1 text-xs text-gray-500">
          Corrige el monto o el estado. Los totales se recalculan solos (solo cuentan los aprobados).
        </p>
        <form @submit.prevent="guardarEdicionAbono" class="mt-5 space-y-4">
          <div>
            <label class="block text-xs text-gray-500 mb-1">Monto ($)</label>
            <input
              v-model.number="formularioEdicion.monto"
              type="number"
              min="1"
              step="1"
              class="w-full text-sm text-gray-900 border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#A08B63]"
            />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Estado</label>
            <select
              v-model.number="formularioEdicion.estado"
              class="w-full text-sm text-gray-900 border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#A08B63] bg-white"
            >
              <option :value="0">Pendiente</option>
              <option :value="1">Aprobado</option>
              <option :value="2">Rechazado</option>
            </select>
          </div>
          <div class="flex flex-col gap-3 pt-2">
            <button
              type="submit"
              :disabled="editandoAbono"
              class="bg-[#242321] px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#343330] disabled:opacity-50"
            >
              {{ editandoAbono ? 'Guardando...' : 'Guardar cambios' }}
            </button>
            <button
              type="button"
              class="text-xs text-zinc-400 underline-offset-4 hover:underline"
              @click="abonoEditando = null"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL: confirmar eliminación del pedido -->
    <div
      v-if="pedidoAEliminar"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      @click.self="pedidoAEliminar = null"
    >
      <div class="w-full max-w-sm bg-white p-8 text-center shadow-xl">
        <p class="text-sm font-medium text-gray-900">
          ¿Eliminar el pedido #{{ pedidoAEliminar.numero }}?
        </p>
        <p class="mt-2 text-xs text-gray-500">
          Esta acción no se puede deshacer. Solo es posible si el pedido
          no tiene pagos registrados.
        </p>
        <div class="mt-6 flex flex-col gap-3">
          <button
            type="button"
            class="bg-red-600 px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-red-800"
            @click="confirmarEliminacion"
          >
            Sí, eliminar
          </button>
          <button
            type="button"
            class="text-xs text-zinc-400 underline-offset-4 hover:underline"
            @click="pedidoAEliminar = null"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>