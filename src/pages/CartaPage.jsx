import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import styles from './CartaPage.module.css'
import Header from '../components/Header'
import CategoriasTabs from '../components/CategoriasTabs'
import PlatoCard from '../components/PlatoCard'
import CartButton from '../components/CartButton'
import CartDrawer from '../components/CartDrawer'
import DessertCartButton from '../components/DessertCartButton'
import EstadoPedido from '../components/EstadoPedido'
import DessertPrompt from '../components/DessertPrompt'
import { useCart } from '../hooks/useCart'
import { categorias, platos } from '../lib/data'

export default function CartaPage() {
  const { mesaId } = useParams()
  const { state, dispatch } = useCart()
  const [categoriaActiva, setCategoriaActiva] = useState(categorias[0].id)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const mesa = `Mesa ${mesaId}`

  useEffect(() => {
    dispatch({ type: 'SET_MESA', mesa })
  }, [mesa, dispatch])

  // Fases del pedido
  if (state.phase === 'tracking') return <EstadoPedido mesa={mesa} />
  if (state.phase === 'dessert_prompt' || state.phase === 'done') {
    return <DessertPrompt mesa={mesa} />
  }

  const esPostres = state.phase === 'dessert_ordering'
  const platosFiltrados = esPostres
    ? platos.filter(p => p.c === 'pos')
    : platos.filter(p => p.c === categoriaActiva)
  const catObj = categorias.find(c => c.id === categoriaActiva)

  return (
    <div className={styles.page}>
      <Header mesa={mesa} />

      {esPostres ? (
        <div className={styles.postresIntro}>
          <p className={styles.postresTag}>🍮 Postres</p>
          <h2 className={styles.categoriaNombre}>¿Qué queréis de postre?</h2>
        </div>
      ) : (
        <CategoriasTabs activa={categoriaActiva} onChange={setCategoriaActiva} />
      )}

      <main className={styles.main}>
        {!esPostres && (
          <div className={styles.categoriaHeader}>
            <span className={styles.categoriaEmoji}>{catObj?.emoji}</span>
            <h2 className={styles.categoriaNombre}>{catObj?.nombre}</h2>
            <span className={styles.categoriaCuenta}>
              {platosFiltrados.filter(p => p.ok).length} platos
            </span>
          </div>
        )}

        {categoriaActiva === 'beb' && !esPostres && (
          <div className={styles.bebidaAviso}>
            💡 Puedes elegir si quieres las bebidas ahora o junto con la comida
          </div>
        )}

        <div className={styles.lista}>
          {platosFiltrados.map((plato, i) => (
            <div key={plato.id} style={{ animationDelay: `${i * 0.05}s` }}>
              <PlatoCard plato={plato} />
            </div>
          ))}
        </div>

        <div style={{ height: '110px' }} />
      </main>

      {esPostres
        ? <DessertCartButton />
        : <CartButton onClick={() => setDrawerOpen(true)} />}

      {drawerOpen && (
        <CartDrawer
          onClose={() => setDrawerOpen(false)}
          onEnviar={() => setDrawerOpen(false)}
        />
      )}
    </div>
  )
}
