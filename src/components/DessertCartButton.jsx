import { useState } from 'react'
import styles from './CartButton.module.css'
import { useCart } from '../hooks/useCart'
import { enviarPedido } from '../lib/pedidos'

export default function DessertCartButton() {
  const { state, dispatch, totalItems, totalPrecio } = useCart()
  const [enviando, setEnviando] = useState(false)

  if (totalItems === 0) return null

  async function handleEnviar() {
    setEnviando(true)
    try {
      const pedidoId = await enviarPedido(state, totalPrecio, 'postres')
      dispatch({ type: 'DESSERT_SENT', pedidoId })
    } catch (e) {
      console.error('Error al enviar postres', e)
      setEnviando(false)
      alert('No se pudo enviar el pedido. Inténtalo de nuevo.')
    }
  }

  return (
    <div className={styles.wrapper}>
      <button className={styles.btn} onClick={handleEnviar} disabled={enviando}>
        <span className={styles.left}>
          <span className={styles.badge}>{totalItems}</span>
          <span className={styles.label}>
            {enviando ? 'Enviando…' : '🍮 Pedir postres'}
          </span>
        </span>
        <span className={styles.total}>{totalPrecio.toFixed(2)} €</span>
      </button>
    </div>
  )
}
