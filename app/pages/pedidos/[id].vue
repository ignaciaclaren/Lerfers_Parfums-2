<script setup lang="ts">
definePageMeta({
  middleware: ['auth'] // Solo usuarios logueados pueden ver sus pedidos
})

const toast = useToast()

const route = useRoute()
const idParam = route.params.id

// Cargamos la información del pedido (el <any> evita el error falso de TypeScript)
const { data: pedido, refresh, pending } = await useFetch<any>(`/api/pedidos/${idParam}`)

// Estados del modal y formulario
const mostrarModal = ref(false)
const enviando = ref(false)
const inputArchivo = ref<HTMLInputElement | null>(null)

const formulario = ref({
  monto: '',
  metodoPago: 'Transferencia',
  archivo: null as File | null
})

// Manejar la selección del archivo
const seleccionarArchivo = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    formulario.value.archivo = target.files[0]
  } else {
    formulario.value.archivo = null
  }
}

// Enviar el abono
const enviarAbono = async () => {
  if (!formulario.value.monto || Number(formulario.value.monto) <= 0) {
    toast.error('Por favor, ingresa un monto válido.')
    return
  }

  if (formulario.value.metodoPago === 'Transferencia' && !formulario.value.archivo) {
    toast.error('Debes subir el comprobante para la transferencia.')
    return
  }

  enviando.value = true
  let urlComprobante = ''

  try {
    // 1. Si es transferencia, primero subimos la imagen al servidor
    if (formulario.value.metodoPago === 'Transferencia' && formulario.value.archivo) {
      const formData = new FormData()
      formData.append('comprobante', formulario.value.archivo)

      const uploadRes = await $fetch<any>('/api/upload', {
        method: 'POST',
        body: formData
      })
      urlComprobante = uploadRes.url
    }

    // 2. Guardamos el registro del abono en la base de datos
    await $fetch('/api/pagos', {
      method: 'POST',
      body: {
        codPedido: parseInt(String(idParam).replace('PED-', '')),
        monto: Number(formulario.value.monto),
        metodoPago: formulario.value.metodoPago,
        urlComprobante: urlComprobante
      }
    })

    // 3. Limpiamos, cerramos y recargamos
    toast.exito('¡Abono informado con éxito! Nuestro equipo lo revisará a la brevedad.')
    cerrarModal()
    await refresh()

  } catch (error) {
    console.error(error)
    toast.error('Ocurrió un error al enviar el abono. Inténtalo de nuevo.')
  } finally {
    enviando.value = false
  }
}

const cerrarModal = () => {
  mostrarModal.value = false
  formulario.value = { monto: '', metodoPago: 'Transferencia', archivo: null }
  if (inputArchivo.value) inputArchivo.value.value = ''
}
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-10 space-y-8">
    <button @click="$router.push('/mis-pedidos')" class="text-sm text-gray-500 hover:text-black font-medium mb-4 flex items-center gap-2">
      &larr; Volver a mis pedidos
    </button>

    <div v-if="pending" class="text-center py-20 text-gray-500">Cargando pedido...</div>

    <template v-else-if="pedido">
      <!-- ENCABEZADO -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">Detalle</p>
          <h1 class="text-3xl font-light mt-1 text-gray-900">{{ pedido.numero }}</h1>
        </div>
        <span class="inline-flex px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">
          Estado: {{ pedido.estado }}
        </span>
      </div>

      <!-- RESUMEN FINANCIERO -->
      <div class="grid grid-cols-3 gap-4 bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-wider font-semibold">Total</p>
          <p class="text-lg font-medium mt-1">${{ pedido.pago.total.toLocaleString('es-CL') }}</p>
        </div>
        <div>
          <p class="text-xs text-green-600 uppercase tracking-wider font-semibold">Pagado</p>
          <p class="text-lg font-medium mt-1 text-green-700">${{ pedido.pago.pagado.toLocaleString('es-CL') }}</p>
        </div>
        <div>
          <p class="text-xs text-red-500 uppercase tracking-wider font-semibold">Saldo pendiente</p>
          <p class="text-xl font-bold mt-1 text-red-600">${{ pedido.pago.saldo.toLocaleString('es-CL') }}</p>
        </div>
      </div>

      <!-- HISTORIAL DE ABONOS -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div class="bg-[#FAF9F6] px-6 py-4 flex justify-between items-center border-b border-gray-200">
          <h3 class="text-sm font-semibold uppercase tracking-wider text-gray-700">Tus Abonos</h3>
          <button 
            v-if="pedido.pago.saldo > 0"
            @click="mostrarModal = true"
            class="text-xs bg-[#242321] text-white px-4 py-2 rounded-lg hover:bg-black transition font-medium"
          >
            + Informar pago
          </button>
        </div>

        <div class="p-0">
          <table class="w-full text-left">
            <thead class="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
              <tr>
                <th class="px-6 py-3 font-semibold">Monto</th>
                <th class="px-6 py-3 font-semibold">Método</th>
                <th class="px-6 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="abono in pedido.abonos" :key="abono.id" class="text-sm">
                <td class="px-6 py-4 font-medium text-gray-900">${{ abono.monto.toLocaleString('es-CL') }}</td>
                <td class="px-6 py-4 text-gray-600">{{ abono.metodo }}</td>
                <td class="px-6 py-4">
                  <span v-if="abono.estado === 0" class="text-amber-600 bg-amber-50 px-2 py-1 rounded text-xs font-semibold">En revisión</span>
                  <span v-else-if="abono.estado === 1" class="text-green-600 bg-green-50 px-2 py-1 rounded text-xs font-semibold">Aprobado</span>
                  <span v-else class="text-red-600 bg-red-50 px-2 py-1 rounded text-xs font-semibold">Rechazado</span>
                </td>
              </tr>
              <tr v-if="!pedido.abonos || pedido.abonos.length === 0">
                <td colspan="3" class="px-6 py-8 text-center text-gray-500 text-sm">No has registrado abonos para este pedido.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- MODAL INFORMAR PAGO -->
    <div v-if="mostrarModal" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div class="p-6 border-b border-gray-100">
          <h3 class="text-lg font-bold text-gray-900">Informar Abono</h3>
          <p class="text-sm text-gray-500 mt-1">Sube tu comprobante para descontarlo del saldo.</p>
        </div>

        <form @submit.prevent="enviarAbono" class="p-6 space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Monto abonado ($)</label>
            <input 
              v-model="formulario.monto" 
              type="number" 
              placeholder="Ej: 15000"
              class="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:border-[#A08B63]"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Método de pago</label>
            <select 
              v-model="formulario.metodoPago"
              class="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:border-[#A08B63] bg-white"
            >
              <option value="Transferencia">Transferencia bancaria</option>
              <option value="Efectivo">Efectivo (Presencial)</option>
            </select>
          </div>

          <div v-if="formulario.metodoPago === 'Transferencia'" class="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <label class="block text-sm font-semibold text-gray-900 mb-2">Comprobante (Imagen o PDF)</label>
            <input 
              type="file" 
              ref="inputArchivo"
              accept="image/*,application/pdf"
              @change="seleccionarArchivo"
              class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[#A08B63] file:text-white hover:file:bg-[#8A7753]"
            />
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <button type="button" @click="cerrarModal" class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition">
              Cancelar
            </button>
            <button type="submit" :disabled="enviando" class="px-4 py-2 text-sm bg-[#242321] text-white rounded-lg hover:bg-black font-medium transition disabled:opacity-50">
              {{ enviando ? 'Subiendo...' : 'Enviar abono' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>