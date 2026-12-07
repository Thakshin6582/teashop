import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const StoreContext = createContext(null)

function readStorage(key) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage('tea-house-cart'))
  const [wishlist, setWishlist] = useState(() => readStorage('tea-house-wishlist'))

  useEffect(() => localStorage.setItem('tea-house-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('tea-house-wishlist', JSON.stringify(wishlist)), [wishlist])

  const value = useMemo(() => ({
    cart,
    wishlist,
    cartCount: cart.reduce((total, item) => total + item.quantity, 0),
    subtotal: cart.reduce((total, item) => total + item.price * item.quantity, 0),
    addToCart(product, quantity = 1) {
      setCart(current => {
        const key = product.variantId || product.id
        const found = current.find(item => (item.variantId || item.id) === key)
        return found
          ? current.map(item => (item.variantId || item.id) === key ? { ...item, quantity: item.quantity + quantity } : item)
          : [...current, { ...product, quantity }]
      })
    },
    updateQuantity(id, amount) {
      setCart(current => current
        .map(item => (item.variantId || item.id) === id ? { ...item, quantity: item.quantity + amount } : item)
        .filter(item => item.quantity > 0))
    },
    removeFromCart(id) {
      setCart(current => current.filter(item => (item.variantId || item.id) !== id))
    },
    clearCart() {
      setCart([])
    },
    toggleWishlist(id) {
      setWishlist(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
    },
  }), [cart, wishlist])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used within StoreProvider')
  return context
}
