import { useState } from 'react'
import styles from './CartDrawer.module.css'
import { useCart } from '../hooks/useCart'
import { enviarPedido } from '../lib/pedidos'

export default function CartDrawer({ onClose, onEnviar }) {
  const { state, dispatch, totalItems, totalPrecio } = useCart()
  const [enviando, setEnviando] = useState(false)

  const comida = state.items.filter(i => i.plato.c !== 'beb')
  const bebidas = state.items.filter(i => i.plato.c === 'beb')

  async function handleEnviar() {
    setEnviando(true)
    try {
      const pedidoId = await enviarPedido(state, totalPrecio, 'normal')
      dispatch({ type: 'PEDIDO_ENVIADO', pedidoId })
      onEnviar()
    } catch (e) {
      console.error('Error al enviar pedido', e)
      setEnviando(false)
      alert('No se pudo enviar el pedido. Inténtalo de nuevo.')
    }
  }

  function renderItem(item) {
    const esBebida = item.plato.c === 'beb'
    const conComida = item.drinkTiming === 'with'
    return (
      <div key={item.plato.id} className={styles.item}>
        <div className={styles.itemInfo}>
          <div className={styles.itemNombreWrap}>
            <span className={styles.itemNombre}>{item.plato.nombre}</span>
            {esBebida && (
              <span className={`${styles.timingBadge} ${conComida ? styles.timingWith : styles.timingNow}`}>
                {conComida ? 'Con la comida' : 'Ahora'}
              </span>
            )}
          </div>
          <span className={styles.itemPrecio}>
            {(item.plato.precio * item.cantidad).toFixed(2)} €
          </span>
        </div>
        <div className={styles.itemControls}>
          <div className={styles.counter}>
            <button
              className={styles.btnC}
              onClick={() => dispatch({ type: 'UPDATE_CANTIDAD', platoId: item.plato.id, cantidad: item.cantidad - 1 })}
            >−</button>
            <span className={styles.counterNum}>{item.cantidad}</span>
            <button
              className={styles.btnC}
              onClick={() => dispatch({ type: 'ADD_ITEM', plato: item.plato })}
            >+</button>
          </div>
          <span className={styles.unitPrice}>{item.plato.precio.toFixed(2)} € c/u</span>
        </div>
        <input
          className={styles.notaInput}
          placeholder="Alguna nota (sin cebolla, poco hecho…)"
          value={item.nota}
          onChange={e => dispatch({ type: 'UPDATE_NOTA', platoId: item.plato.id, nota: e.target.value })}
        />
      </div>
    )
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        <div className={styles.handle} />

        <div className={styles.header}>
          <h2 className={styles.title}>Tu pedido</h2>
          <button className={styles.btnClose} onClick={onClose}>✕</button>
        </div>

        <div className={styles.items}>
          {totalItems === 0 && (
            <p className={styles.vacio}>Tu pedido está vacío</p>
          )}
          {comida.length > 0 && <p className={styles.grupoLabel}>🍽 Comida</p>}
          {comida.map(renderItem)}
          {bebidas.length > 0 && <p className={styles.grupoLabel}>🍷 Bebidas</p>}
          {bebidas.map(renderItem)}
        </div>

        <div className={styles.footer}>
          <div className={styles.subtotal}>
            <span className={styles.subtotalLabel}>Total</span>
            <span className={styles.subtotalValor}>{totalPrecio.toFixed(2)} €</span>
          </div>

          <button
            className={`${styles.btnEnviar} ${enviando ? styles.enviando : ''}`}
            onClick={handleEnviar}
            disabled={enviando || totalItems === 0}
          >
            {enviando ? <span className={styles.spinner} /> : '🚀 Enviar pedido a cocina'}
          </button>

          <p className={styles.aviso}>
            Un camarero confirmará tu pedido en breve
          </p>
        </div>
      </div>
    </div>
  )
}
