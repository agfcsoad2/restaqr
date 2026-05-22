import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './hooks/useCart'
import CartaPage from './pages/CartaPage'
import CocinaPage from './pages/CocinaPage'
import './index.css'

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/mesa/:mesaId" element={<CartaPage />} />
          <Route path="/cocina" element={<CocinaPage />} />
          <Route path="*" element={<Navigate to="/mesa/1" replace />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
