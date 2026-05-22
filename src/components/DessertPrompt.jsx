import styles from './DessertPrompt.module.css'
import { useCart } from '../hooks/useCart'

export default function DessertPrompt() {
  const { state, dispatch } = useCart()

  if (state.phase === 'done') {
    return (
      <div className={styles.wrap}>
        <div className={styles.card}>
          <span className={styles.icon}>🏁</span>
          <h2 className={styles.title}>¡Que aproveche!</h2>
          <p className={styles.text}>
            El camarero os traerá lo que falta en breve y os pasará
            la cuenta cuando queráis.
          </p>
          <div className={styles.aviso}>
            Para pagar o pedir algo más, llama al camarero 🤚
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <span className={`${styles.icon} ${styles.bounce}`}>🎉</span>
        <h2 className={styles.title}>¡Todo listo!</h2>
        <p className={styles.text}>
          Tu pedido ya está servido.<br />
          ¿Os apetece algo de postre?
        </p>
        <button
          className={styles.btnPrimary}
          onClick={() => dispatch({ type: 'DESSERT_ORDER' })}
        >
          🍮 Sí, ver los postres
        </button>
        <button
          className={styles.btnSecondary}
          onClick={() => dispatch({ type: 'DESSERT_SENT' })}
        >
          No gracias, pedir la cuenta
        </button>
      </div>
    </div>
  )
}
