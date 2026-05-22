import { useState } from 'react'
import styles from './PlatoCard.module.css'
import { useCart } from '../hooks/useCart'
import DrinkTiming from './DrinkTiming'

export default function PlatoCard({ plato }) {
  const { state, dispatch } = useCart()
  const [imgError, setImgError] = useState(false)
  const [added, setAdded] = useState(false)

  const itemEnCarrito = state.items.find(i => i.plato.id === plato.id)
  const cantidad = itemEnCarrito?.cantidad || 0
  const esBebida = plato.c === 'beb'

  function handleAdd() {
    dispatch({ type: 'ADD_ITEM', plato })
    setAdded(true)
    setTimeout(() => setAdded(false), 500)
  }

  function handleMenos() {
    dispatch({ type: 'UPDATE_CANTIDAD', platoId: plato.id, cantidad: cantidad - 1 })
  }

  return (
    <article className={`${styles.card} ${!plato.ok ? styles.agotado : ''}`}>
      <div className={styles.imgWrap}>
        {!imgError ? (
          <img
            src={plato.foto}
            alt={plato.nombre}
            className={styles.img}
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className={styles.imgFallback}>🍽</div>
        )}
        {plato.popular && plato.ok && (
          <span className={styles.popularBadge}>⭐ Popular</span>
        )}
        {!plato.ok && (
          <div className={styles.agotadoBadge}>Agotado</div>
        )}
      </div>

      <div className={styles.info}>
        <div className={styles.top}>
          <h3 className={styles.nombre}>{plato.nombre}</h3>
          <span className={styles.precio}>{plato.precio.toFixed(2)} €</span>
        </div>

        <p className={styles.desc}>{plato.desc}</p>

        {plato.ok && (
          <div className={styles.actions}>
            {cantidad === 0 ? (
              <button
                className={`${styles.btnAdd} ${added ? styles.added : ''}`}
                onClick={handleAdd}
              >
                {added ? '✓ Añadido' : '+ Añadir'}
              </button>
            ) : (
              <div className={styles.counterCol}>
                <div className={styles.counter}>
                  <button className={styles.btnCounter} onClick={handleMenos}>−</button>
                  <span className={styles.counterNum}>{cantidad}</span>
                  <button className={styles.btnCounter} onClick={handleAdd}>+</button>
                </div>
                {esBebida && itemEnCarrito && (
                  <DrinkTiming platoId={plato.id} value={itemEnCarrito.drinkTiming} />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
