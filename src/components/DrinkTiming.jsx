import styles from './DrinkTiming.module.css'
import { useCart } from '../hooks/useCart'

const opciones = [
  { value: 'now', label: '🥂 Ahora' },
  { value: 'with', label: '🍽 Con la comida' },
]

export default function DrinkTiming({ platoId, value }) {
  const { dispatch } = useCart()
  return (
    <div className={styles.wrap}>
      <span className={styles.label}>¿Cuándo?</span>
      {opciones.map(op => (
        <button
          key={op.value}
          className={`${styles.opt} ${value === op.value ? styles.activa : ''}`}
          onClick={() => dispatch({ type: 'DRINK_TIMING', platoId, value: op.value })}
        >
          {op.label}
        </button>
      ))}
    </div>
  )
}
