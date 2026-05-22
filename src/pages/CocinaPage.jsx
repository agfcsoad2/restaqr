import { useState, useEffect } from 'react'
import styles from './CocinaPage.module.css'
import { escucharPedidos, avanzarEstadoPedido, marcarItem } from '../lib/pedidos'
import { DEMO_MODE } from '../lib/firebase'

const estadoConfig = {
  nuevo:      { label: 'Nuevo',     color: '#e05252', btnLabel: 'Empezar',     btnColor: '#c9a84c' },
  preparando: { label: 'En cocina', color: '#c9a84c', btnLabel: 'Marcar listo', btnColor: '#52a86e' },
  listo:      { label: 'Listo',     color: '#52a86e', btnLabel: 'Entregado ✓',  btnColor: '#3a3528' },
}

const itemIcon = { espera: '⏳', preparando: '👨‍🍳', listo: '✅' }
const nextItemStatus = { espera: 'preparando', preparando: 'listo', listo: null }

// Datos de ejemplo para modo demo (sin Firebase configurado)
const pedidosDemo = [
  { firebaseId: 'd1', mesa: 'Mesa 4', hora: '13:42', estado: 'nuevo', tipo: 'normal', total: 40.5, itemStatuses: {},
    items: [
      { id: '1', nombre: 'Croquetas de jamón', cantidad: 2, nota: '' },
      { id: '12', nombre: 'Vino tinto de la casa', cantidad: 2, nota: '', drinkTiming: 'with' },
    ] },
  { firebaseId: 'd2', mesa: 'Mesa 7', hora: '13:38', estado: 'preparando', tipo: 'normal', total: 41.5, itemStatuses: { '5': 'preparando' },
    items: [
      { id: '5', nombre: 'Secreto ibérico a la brasa', cantidad: 1, nota: 'Poco hecho' },
      { id: '6', nombre: 'Merluza a la plancha', cantidad: 1, nota: '' },
    ] },
]

export default function CocinaPage() {
  const [pedidos, setPedidos] = useState(DEMO_MODE ? pedidosDemo : [])

  useEffect(() => {
    if (DEMO_MODE) return
    const unsub = escucharPedidos(setPedidos)
    return () => unsub()
  }, [])

  function handleAvanzar(pedido) {
    if (DEMO_MODE) {
      const next = { nuevo: 'preparando', preparando: 'listo', listo: 'entregado' }
      setPedidos(prev => prev
        .map(p => p.firebaseId === pedido.firebaseId ? { ...p, estado: next[p.estado] } : p)
        .filter(p => p.estado !== 'entregado'))
      return
    }
    avanzarEstadoPedido(pedido)
  }

  function handleItem(pedido, item) {
    const actual = pedido.itemStatuses?.[item.id] || 'espera'
    const siguiente = nextItemStatus[actual]
    if (DEMO_MODE) {
      setPedidos(prev => prev.map(p => {
        if (p.firebaseId !== pedido.firebaseId) return p
        const st = { ...(p.itemStatuses || {}) }
        if (siguiente) st[item.id] = siguiente
        else delete st[item.id]
        return { ...p, itemStatuses: st }
      }))
      return
    }
    marcarItem(pedido.firebaseId, item.id, siguiente)
  }

  const counts = {
    nuevo: pedidos.filter(p => p.estado === 'nuevo').length,
    preparando: pedidos.filter(p => p.estado === 'preparando').length,
    listo: pedidos.filter(p => p.estado === 'listo').length,
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>👨‍🍳</span>
          <div>
            <h1 className={styles.title}>Cocina</h1>
            <p className={styles.subtitle}>Casa Vermell · Vista en tiempo real</p>
          </div>
        </div>
        <div className={styles.stats}>
          <span className={styles.stat}>
            <span className={styles.statNum}>{counts.nuevo}</span>
            <span className={styles.statLabel}>Nuevos</span>
          </span>
          <span className={styles.stat}>
            <span className={styles.statNum}>{counts.preparando}</span>
            <span className={styles.statLabel}>En cocina</span>
          </span>
          <span className={styles.stat}>
            <span className={styles.statNum}>{counts.listo}</span>
            <span className={styles.statLabel}>Listos</span>
          </span>
        </div>
      </header>

      <main className={styles.main}>
        {pedidos.length === 0 && (
          <div className={styles.empty}>
            <span>🍽</span>
            <p>Sin pedidos pendientes</p>
          </div>
        )}

        <div className={styles.grid}>
          {pedidos.map(pedido => {
            const cfg = estadoConfig[pedido.estado] || estadoConfig.nuevo
            const esPostres = pedido.tipo === 'postres'
            return (
              <article key={pedido.firebaseId} className={`${styles.card} ${styles[pedido.estado]}`}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardMeta}>
                    <span className={styles.cardMesa}>{pedido.mesa}</span>
                    <span className={styles.cardHora}>{pedido.hora}</span>
                    {esPostres && <span className={styles.postresBadge}>🍮 Postres</span>}
                  </div>
                  <span
                    className={styles.estadoBadge}
                    style={{ background: cfg.color + '22', color: cfg.color, borderColor: cfg.color + '44' }}
                  >
                    {cfg.label}
                  </span>
                </div>

                <ul className={styles.items}>
                  {(pedido.items || []).map(item => {
                    const st = pedido.itemStatuses?.[item.id] || 'espera'
                    return (
                      <li key={item.id} className={styles.item}>
                        <span className={styles.itemCant}>{item.cantidad}×</span>
                        <div className={styles.itemInfo}>
                          <span className={styles.itemNombre}>{item.nombre}</span>
                          {item.nota && <span className={styles.itemNota}>📝 {item.nota}</span>}
                          {item.drinkTiming && (
                            <span
                              className={styles.itemTiming}
                              style={{ color: item.drinkTiming === 'with' ? '#5284e0' : 'var(--text-3)' }}
                            >
                              🥂 {item.drinkTiming === 'with' ? 'Servir con la comida' : 'Servir ahora'}
                            </span>
                          )}
                        </div>
                        <button
                          className={styles.itemStatusBtn}
                          onClick={() => handleItem(pedido, item)}
                          title="Cambiar estado del plato"
                        >
                          {itemIcon[st]}
                        </button>
                      </li>
                    )
                  })}
                </ul>

                <div className={styles.cardFooter}>
                  <span className={styles.total}>{Number(pedido.total || 0).toFixed(2)} €</span>
                  <button
                    className={styles.btnAvanzar}
                    style={{ background: cfg.btnColor }}
                    onClick={() => handleAvanzar(pedido)}
                  >
                    {cfg.btnLabel}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}
