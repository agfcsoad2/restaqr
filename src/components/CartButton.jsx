import styles from './CartButton.module.css'
import { useCart } from '../hooks/useCart'

export default function CartButton({ onClick }) {
  const { totalItems, totalPrecio } = useCart()

  if (totalItems === 0) return null

  return (
    <div className={styles.wrapper}>
      <button className={styles.btn} onClick={onClick}>
        <span className={styles.left}>
          <span className={styles.badge}>{totalItems}</span>
          <span className={styles.label}>Ver pedido</span>
        </span>
        <span className={styles.total}>{totalPrecio.toFixed(2)} €</span>
      </button>
    </div>
  )
}
