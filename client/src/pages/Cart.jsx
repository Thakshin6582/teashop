import { useState } from 'react'
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { imageUrl } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function Cart() {
  const [removingId, setRemovingId] = useState(null)
  const { cart, subtotal, updateQuantity, removeFromCart } = useStore()
  const shipping = subtotal === 0 || subtotal >= 1500 ? 0 : 99
  return (
    <>
      <Navbar />
      <main className="cart-page">
        <div className="cart-heading reveal" data-reveal="up"><span className="eyebrow">Your little collection</span><h1>Your <em>tea bag.</em></h1><p>{cart.length ? `${cart.reduce((sum, item) => sum + item.quantity, 0)} lovely thing${cart.reduce((sum, item) => sum + item.quantity, 0) === 1 ? '' : 's'} in here` : 'Room for something lovely.'}</p></div>
        {cart.length ? (
          <div className="cart-layout">
            <section className="cart-items reveal" data-reveal="left">
              <div className="cart-table-heading"><span>Your selection</span><span>Quantity</span><span>Price</span></div>
              {cart.map(item => {
                const itemId = item.variantId || item.id
                const isRemoving = removingId === itemId
                return (
                <article
                  className={`cart-line ${isRemoving ? 'is-removing' : ''}`}
                  key={itemId}
                  onAnimationEnd={event => {
                    if (isRemoving && event.animationName === 'cart-line-remove') {
                      removeFromCart(itemId)
                      setRemovingId(null)
                    }
                  }}
                >
                  <Link to={`/product/${item.id}`} className="cart-thumb"><img src={imageUrl(item.image, 300)} alt={item.name} /></Link>
                  <div className="cart-item-copy"><span>{item.kind}</span><Link to={`/product/${item.id}`}><h3>{item.name}</h3></Link><p>{item.packSize || '50g'} · Packed fresh</p><button className="remove-item" disabled={isRemoving} onClick={() => setRemovingId(itemId)}><Trash2 size={13} /> Remove</button></div>
                  <div className="quantity-control"><button aria-label={`Decrease ${item.name} quantity`} disabled={isRemoving} onClick={() => updateQuantity(itemId, -1)}><Minus size={14} /></button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} disabled={isRemoving} onClick={() => updateQuantity(itemId, 1)}><Plus size={14} /></button></div>
                  <strong className="cart-line-price">₹{item.price * item.quantity}</strong>
                </article>
                )
              })}
              <Link to="/shop" className="continue-shopping"><ArrowLeft size={15} /> Keep looking around</Link>
            </section>
            <aside className="order-summary reveal" data-reveal="right"><span className="eyebrow">The little details</span><h2>Order <em>summary</em></h2><div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div><div className="summary-row"><span>Delivery</span><span>{shipping ? `₹${shipping}` : 'On us'}</span></div><div className="free-delivery-note">{subtotal >= 1500 ? 'You’ve unlocked complimentary delivery.' : `Add ₹${Math.max(0, 1500 - subtotal)} more for free delivery.`}</div><div className="summary-total"><span>Total</span><strong>₹{subtotal + shipping}</strong></div><Link className="button button-dark checkout-button" to="/checkout">Make it yours <ArrowRight size={16} /></Link><p className="secure-note">Thoughtfully packed · Secure checkout</p></aside>
          </div>
        ) : (
          <div className="empty-cart"><span className="empty-bag-icon"><ShoppingBag size={25} /></span><h2>Nothing steeping just yet.</h2><p>Your next favourite is only a little further along.</p><Link to="/shop" className="button button-dark">Explore our teas <ArrowRight size={16} /></Link></div>
        )}
      </main>
      <Footer />
    </>
  )
}
