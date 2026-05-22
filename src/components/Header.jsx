import styles from './Header.module.css'
import { restaurante } from '../lib/data'

export default function Header({ mesa }) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.logo}>🍽</span>
        <div>
          <h1 className={styles.nombre}>{restaurante.nombre}</h1>
          <p className={styles.slogan}>{restaurante.slogan}</p>
        </div>
      </div>
      <div className={styles.mesa}>
        <span className={styles.mesaLabel}>📍</span>
        <span className={styles.mesaNombre}>{mesa || '—'}</span>
      </div>
    </header>
  )
}
