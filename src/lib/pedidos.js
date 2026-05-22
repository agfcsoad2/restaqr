// Capa de acceso a pedidos. Encapsula Firebase Realtime Database.
// En DEMO_MODE no toca la red: la app simula la cocina localmente.

import { db, DEMO_MODE } from './firebase'
import { ref, push, set, onValue, update } from 'firebase/database'

function construirPedido(state, total, tipo) {
  return {
    mesa: state.mesa || 'Mesa ?',
    hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    estado: 'nuevo',
    tipo, // 'normal' | 'postres'
    items: state.items.map(i => ({
      id: i.plato.id,
      nombre: i.plato.nombre,
      cantidad: i.cantidad,
      nota: i.nota || '',
      drinkTiming: i.drinkTiming || null,
    })),
    total,
    timestamp: Date.now(),
  }
}

// Escribe un pedido nuevo. Devuelve su id (clave Firebase o id local en demo).
export async function enviarPedido(state, total, tipo = 'normal') {
  const pedido = construirPedido(state, total, tipo)
  if (DEMO_MODE) {
    await new Promise(r => setTimeout(r, 900))
    return 'demo-' + Date.now()
  }
  const pedidoRef = push(ref(db, 'pedidos'))
  await set(pedidoRef, pedido)
  return pedidoRef.key
}

// Escucha un pedido concreto en tiempo real. Devuelve función de limpieza.
export function escucharPedido(pedidoId, callback) {
  if (DEMO_MODE || !pedidoId) return () => {}
  const pedidoRef = ref(db, `pedidos/${pedidoId}`)
  return onValue(pedidoRef, snap => callback(snap.val()))
}

// Escucha todos los pedidos activos (vista cocina). Devuelve función de limpieza.
export function escucharPedidos(callback) {
  if (DEMO_MODE) return () => {}
  const pedidosRef = ref(db, 'pedidos')
  return onValue(pedidosRef, snap => {
    const data = snap.val() || {}
    const arr = Object.entries(data)
      .map(([id, val]) => ({ ...val, firebaseId: id }))
      .filter(p => p.estado !== 'entregado')
      .sort((a, b) => a.timestamp - b.timestamp)
    callback(arr)
  })
}

// Avanza el estado global de un pedido (nuevo → preparando → listo → entregado).
// Al pasar a preparando/listo propaga ese estado a todos los platos, de modo
// que el tracker del cliente refleje el progreso aunque no se marquen uno a uno.
export async function avanzarEstadoPedido(pedido) {
  if (DEMO_MODE) return
  const next = { nuevo: 'preparando', preparando: 'listo', listo: 'entregado' }
  const siguiente = next[pedido.estado]
  if (!siguiente) return
  const updates = { estado: siguiente }
  if (siguiente === 'preparando' || siguiente === 'listo') {
    const itemStatuses = {}
    ;(pedido.items || []).forEach(it => { itemStatuses[it.id] = siguiente })
    updates.itemStatuses = itemStatuses
  }
  await update(ref(db, `pedidos/${pedido.firebaseId}`), updates)
}

// Marca el estado de un plato individual dentro de un pedido.
export async function marcarItem(firebaseId, itemId, status) {
  if (DEMO_MODE) return
  await update(ref(db, `pedidos/${firebaseId}/itemStatuses`), { [itemId]: status })
}
