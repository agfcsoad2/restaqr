import { useRef, useEffect } from 'react'
import styles from './CategoriasTabs.module.css'
import { categorias } from '../lib/data'

export default function CategoriasTabs({ activa, onChange }) {
  const scrollRef = useRef(null)
  const activeRef = useRef(null)

  useEffect(() => {
    if (activeRef.current && scrollRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      })
    }
  }, [activa])

  return (
    <nav className={styles.nav}>
      <div className={styles.scroll} ref={scrollRef}>
        {categorias.map(cat => (
          <button
            key={cat.id}
            ref={activa === cat.id ? activeRef : null}
            className={`${styles.tab} ${activa === cat.id ? styles.activa : ''}`}
            onClick={() => onChange(cat.id)}
          >
            <span className={styles.emoji}>{cat.emoji}</span>
            <span className={styles.nombre}>{cat.nombre}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
