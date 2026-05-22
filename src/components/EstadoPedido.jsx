import { useEffect } from 'react'
import styles from './EstadoPedido.module.css'
import Header from './Header'
import { useCart } from '../hooks/useCart'
import { escucharPedido } from '../lib/pedidos'
import { DEMO_MODE } from '../lib/firebase'

const STATUS = {
  preparando: { ico: '👨‍🍳', col: 'var(--gold)', lbl: 'Preparando' },
  listo: { ico: '✅', col: 'var(--green)', lbl: 'Listo ✓' },
  espera: { ico: '⏳', col: 'var(--text-3)', lbl: 'En espera' },
}

const PASOS = ['Recibido', 'En cocina', 'Listo']
const PASO_ICON = ['✅', '👨‍🍳', '🔔']

export default function EstadoPedido({ mesa }) {
  const { state, dispatch } = useCart()

  // Modo real: escuchar el pedido en Firebase
  useEffect(() => {
    if (DEMO_MODE) return
    const unsub = escucharPedido(state.pedidoId, data => {
      if (!data) return
      if (data.estado) dispatch({ type: 'UPDATE_ESTADO', estado: data.estado })
      dispatch({ type: 'SET_ITEM_STATUSES', itemStatuses: data.itemStatuses || {} })
    })
    return () => unsub()
  }, [state.pedidoId, dispatch])

  // Modo demo: simular el progreso de la cocina
  useEffect(() => {
    if (!DEMO_MODE) return
    const ids = state.items.map(i => i.plato.id)
    if (ids.length === 0) return
    const timers = []
    timers.push(setTimeout(() => {
      dispatch({ type: 'UPDATE_ESTADO', estado: 'preparando' })
      dispatch({ type: 'SET_ITEM_STATUSES', itemStatuses: { [ids[0]]: 'preparando' } })
    }, 2500))
    timers.push(setTimeout(() => {
      const s = {}
      ids.slice(0, 2).forEach(id => { s[id] = 'preparando' })
      dispatch({ type: 'SET_ITEM_STATUSES', itemStatuses: s })
    }, 5000))
    timers.push(setTimeout(() => {
      const s = {}
      ids.forEach((id, i) => { s[id] = i === 0 ? 'listo' : 'preparando' })
      dispatch({ type: 'SET_ITEM_STATUSES', itemStatuses: s })
    }, 8000))
    timers.push(setTimeout(() => {
      const s = {}
      ids.forEach(id => { s[id] = 'listo' })
      dispatch({ type: 'SET_ITEM_STATUSES', itemStatuses: s })
      dispatch({ type: 'UPDATE_ESTADO', estado: 'listo' })
    }, 11000))
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const statuses = state.items.map(i => state.itemStatuses[i.plato.id] || null)
  const allListo = statuses.length > 0 && statuses.every(x => x === 'listo')
  const anyPrep = statuses.some(x => x === 'preparando' || x === 'listo')
  const globalStep = allListo ? 2 : anyPrep ? 1 : 0

  // Cuando todo está listo → pasar a la propuesta de postres
  useEffect(() => {
    if (allListo && state.phase === 'tracking') {
      const t = setTimeout(() => dispatch({ type: 'DESSERT_PROMPT' }), 1800)
      return () => clearTimeout(t)
    }
  }, [allListo, state.phase, dispatch])

  return (
    <div className={styles.page}>
      <Header mesa={mesa} />

      <div className={styles.progress}>
        <div className={styles.steps}>
          {PASOS.map((paso, i) => (
            <div
              key={paso}
              className={`${styles.stepNode} ${i < 2 ? styles.stepNodeGrow : ''}`}
            >
              <div
                className={`${styles.circle} ${i <= globalStep ? styles.circleActivo : ''} ${i === globalStep ? styles.circleCurrent : ''}`}
              >
                {i < globalStep ? '✓' : PASO_ICON[i]}
              </div>
              {i < 2 && (
                <div className={`${styles.line} ${i < globalStep ? styles.lineActivo : ''}`} />
              )}
            </div>
          ))}
        </div>
        <div className={styles.stepLabels}>
          {['Recibido', 'En preparación', 'Listo'].map((lbl, i) => (
            <span
              key={lbl}
              className={`${styles.stepLabel} ${i === globalStep ? styles.stepLabelActivo : ''}`}
            >
              {lbl}
            </span>
          ))}
        </div>
      </div>

      <main className={styles.main}>
        <p className={styles.sectionTitle}>Estado de tu pedido</p>
        {state.items.map(item => {
          const st = state.itemStatuses[item.plato.id] || null
          const info = STATUS[st] || STATUS.espera
          const esBebida = item.plato.c === 'beb'
          const conComida = item.drinkTiming === 'with'
          return (
            <div key={item.plato.id} className={styles.itemRow}>
              <div className={styles.itemImg}>
                <img src={item.plato.foto} alt={item.plato.nombre} />
                {esBebida && (
                  <div
                    className={styles.itemTiming}
                    style={{ color: conComida ? '#5284e0' : 'var(--gold)' }}
                  >
                    {conComida ? 'Con comida' : 'Ahora'}
                  </div>
                )}
              </div>
              <div className={styles.itemBody}>
                <p className={styles.itemNombre}>
                  {item.cantidad > 1 && <span className={styles.itemCant}>{item.cantidad}× </span>}
                  {item.plato.nombre}
                </p>
                <div className={styles.itemEstado} style={{ color: info.col }}>
                  <span>{info.ico}</span>
                  <span>{info.lbl}</span>
                </div>
              </div>
              <div
                className={`${styles.dot} ${st === 'preparando' ? styles.dotPulse : ''}`}
                style={{ background: info.col }}
              />
            </div>
          )
        })}

        {!allListo && (
          <p className={styles.notaLive}>
            <span className={styles.notaLiveDot}>●</span>
            Actualizando en tiempo real
          </p>
        )}
      </main>
    </div>
  )
}
