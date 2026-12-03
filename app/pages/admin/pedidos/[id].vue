<script setup lang="ts">
const toast = useToast()
definePageMeta({
  layout: 'admin',
  middleware: ['auth']
})

interface ItemPedido {
  nombre: string
  cantidad: number
  precio: number
}

interface Pedido {
  id: number
  numero: string
  cliente: string
  rut: string
  telefono: string
  fechaEnvio: string 
  fechaEnvioFormateada: string 
  estado: 'pendiente' | 'en proceso' | 'entregado'
  comentario: string | null
  items: ItemPedido[]
}

const route = useRoute()
const idParam = route.params.id

// reutilizamos el endpoint de cliente que ya trae el detalle completo
const { data: detalleData, refresh } = await useFetch(`/api/pedidos/${idParam}`)

const estadoEditable = ref<'pendiente' | 'en proceso' | 'entregado'>('pendiente')
const fechaEditable = ref('')
const guardando = ref(false)
const mensajeExito = ref(false)

const pedido = computed<Pedido | null>(() => {
  if (!detalleData.value) return null
  
  let fechaInput = ''
  if (detalleData.value.fechaEntregaRaw) { // Asegúrate de que tu endpoint devuelva la fecha original sin formatear como fechaEntregaRaw
      fechaInput = detalleData.value.fechaEntregaRaw.split('T')[0]
  }

  const p: Pedido = {
    id: parseInt(String(idParam).replace('PED-', '')),
    numero: detalleData.value.numero.replace('PED-', ''),
    cliente: detalleData.value.cliente, // En un caso real, el endpoint debería devolver el cliente
    rut: detalleData.value.rut,
    telefono: detalleData.value.telefono,
    fechaEnvio: fechaInput,
    fechaEnvioFormateada: detalleData.value.fechaEntrega,
    estado: detalleData.value.estado.toLowerCase() as 'pendiente' | 'en proceso' | 'entregado',
    comentario: null,
    items: detalleData.value.productos.map((p: any) => ({
      nombre: p.nombre,
      cantidad: p.cantidad,
      precio: p.precioUnitario
    }))
  }
  return p
})

// Sincronizamos los valores editables cuando se carga el pedido
watchEffect(() => {
  if (pedido.value) {
    estadoEditable.value = pedido.value.estado
    fechaEditable.value = pedido.value.fechaEnvio
  }
})

// Función para guardar los cambios en la base de datos
const guardarCambios = async () => {
  if (!pedido.value) return

  guardando.value = true
  mensajeExito.value = false

  const mapeoEstadosReverse: Record<string, number> = {
    'pendiente': 0,
    'en proceso': 1,
    'entregado': 2
  }

  try {
    await $fetch(`/api/admin/pedidos/${pedido.value.id}`, {
      method: 'PATCH',
      body: {
        estado: mapeoEstadosReverse[estadoEditable.value],
        fechaEstimadaEntrega: fechaEditable.value ? new Date(fechaEditable.value) : null
      }
    })
    
    await refresh() // Recarga los datos del pedido desde la BD
    mensajeExito.value = true
    setTimeout(() => { mensajeExito.value = false }, 3000)
  } catch (error) {
    console.error('Error al actualizar el pedido:', error)
    toast.error('Ocurrió un error al guardar los cambios.')
  } finally {
    guardando.value = false
  }
}

// Verifica si hay cambios sin guardar para mostrar el botón
const hayCambios = computed(() => {
  if (!pedido.value) return false
  return estadoEditable.value !== pedido.value.estado || fechaEditable.value !== pedido.value.fechaEnvio
})

const total = computed(() => {
  return pedido.value?.items.reduce((suma, item) => suma + item.cantidad * item.precio, 0) ?? 0
})

const clasesEstado: Record<Pedido['estado'], string> = {
  pendiente: 'bg-gray-100 text-gray-600',
  'en proceso': 'bg-amber-50 text-amber-700',
  entregado: 'bg-green-50 text-green-700'
}

const etiquetaEstado: Record<Pedido['estado'], string> = {
  pendiente: 'Pendiente',
  'en proceso': 'En proceso',
  entregado: 'Entregado'
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-10 pb-20">
    <!-- VOLVER -->
    <BotonVolver texto="Volver" ruta-fallback="/admin/pedidos" />

    <!-- NO ENCONTRADO -->
    <div v-if="!pedido" class="bg-white border border-black/5 rounded-xl p-10 shadow-sm text-center">
      <p class="text-lg font-medium text-gray-900">Pedido no encontrado</p>
      <p class="text-sm text-gray-500 mt-2">No existe un pedido con ese identificador.</p>
    </div>

    <template v-else>
      <!-- ENCABEZADO -->
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">Ventas</p>
          <h2 class="text-3xl font-light mt-2 text-gray-900">Pedido #{{ pedido.numero }}</h2>
          <p class="text-gray-600 mt-2">Detalle del pedido de {{ pedido.cliente }}.</p>
        </div>
        <span :class="['inline-flex px-3 py-1 rounded-full text-xs font-semibold', clasesEstado[pedido.estado]]">
          {{ etiquetaEstado[pedido.estado] }}
        </span>
      </div>

      <!-- MENSAJE DE ÉXITO -->
      <div v-if="mensajeExito" class="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 text-sm font-medium flex items-center justify-between">
        Cambios guardados correctamente. El cliente ya puede ver el nuevo estado.
        <button @click="mensajeExito = false" class="text-green-600 hover:text-green-900">&times;</button>
      </div>

      <!-- DATOS DEL CLIENTE Y ENVÍO -->
      <div class="grid gap-6 md:grid-cols-2">
        <!-- Tarjeta Cliente (Sin cambios) -->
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

        <!-- Tarjeta Envío (Editables) -->
        <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
          <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4 flex justify-between items-center">
            <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">Envío</p>
            
            <!-- Botón Guardar -->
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
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- COMENTARIO DEL CLIENTE (Sin cambios) -->
      <div v-if="pedido.comentario" class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
        <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
          <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">Comentario del cliente</p>
        </div>
        <p class="px-6 py-5 text-sm text-gray-700">{{ pedido.comentario }}</p>
      </div>

      <!-- PERFUMES PEDIDOS (Sin cambios) -->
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
        <div class="flex items-center justify-end gap-3 border-t border-black/5 bg-[#FAF9F6] px-6 py-5">
          <span class="text-sm uppercase tracking-wider text-gray-600 font-semibold">Total</span>
          <span class="text-lg font-semibold text-gray-900">${{ total.toLocaleString('es-CL') }}</span>
        </div>
      </div>
    </template>
  </div>
</template>