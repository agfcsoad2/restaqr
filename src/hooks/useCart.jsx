import { createContext, useContext, useReducer } from 'react'

const CartContext = createContext(null)

// phase: ordering | tracking | dessert_prompt | dessert_ordering | done
const initialState = {
  items: [],          // [{ plato, cantidad, nota, drinkTiming }]
  mesa: null,
  phase: 'ordering',
  pedidoId: null,         // clave del pedido principal en Firebase
  dessertPedidoId: null,  // clave del pedido de postres
  itemStatuses: {},       // { platoId: 'preparando' | 'listo' }
  estadoPedido: null,     // nuevo | preparando | listo
}

function cartReducer(state, action) {
  switch (action.type) {

    case 'SET_MESA':
      return { ...state, mesa: action.mesa }

    case 'ADD_ITEM': {
      const existe = state.items.find(i => i.plato.id === action.plato.id)
      if (existe) {
        return {
          ...state,
          items: state.items.map(i =>
            i.plato.id === action.plato.id
              ? { ...i, cantidad: i.cantidad + 1 }
              : i
          )
        }
      }
      const esBebida = action.plato.c === 'beb'
      return {
        ...state,
        items: [...state.items, {
          plato: action.plato,
          cantidad: 1,
          nota: '',
          drinkTiming: esBebida ? 'now' : null,
        }]
      }
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(i => i.plato.id !== action.platoId)
      }

    case 'UPDATE_CANTIDAD': {
      if (action.cantidad <= 0) {
        return {
          ...state,
          items: state.items.filter(i => i.plato.id !== action.platoId)
        }
      }
      return {
        ...state,
        items: state.items.map(i =>
          i.plato.id === action.platoId
            ? { ...i, cantidad: action.cantidad }
            : i
        )
      }
    }

    case 'UPDATE_NOTA':
      return {
        ...state,
        items: state.items.map(i =>
          i.plato.id === action.platoId
            ? { ...i, nota: action.nota }
            : i
        )
      }

    case 'DRINK_TIMING':
      return {
        ...state,
        items: state.items.map(i =>
          i.plato.id === action.platoId
            ? { ...i, drinkTiming: action.value }
            : i
        )
      }

    case 'CLEAR_CART':
      return { ...state, items: [] }

    case 'PEDIDO_ENVIADO':
      return {
        ...state,
        phase: 'tracking',
        pedidoId: action.pedidoId,
        estadoPedido: 'nuevo',
        itemStatuses: {},
      }

    case 'UPDATE_ESTADO':
      return { ...state, estadoPedido: action.estado }

    case 'SET_ITEM_STATUSES':
      return { ...state, itemStatuses: action.itemStatuses || {} }

    case 'DESSERT_PROMPT':
      return { ...state, phase: 'dessert_prompt' }

    case 'DESSERT_ORDER':
      // se vacía el carrito para pedir los postres desde cero
      return { ...state, phase: 'dessert_ordering', items: [] }

    case 'DESSERT_SENT':
      return {
        ...state,
        phase: 'done',
        dessertPedidoId: action.pedidoId || state.dessertPedidoId,
      }

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  const totalItems = state.items.reduce((sum, i) => sum + i.cantidad, 0)
  const totalPrecio = state.items.reduce((sum, i) => sum + i.plato.precio * i.cantidad, 0)

  return (
    <CartContext.Provider value={{ state, dispatch, totalItems, totalPrecio }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
