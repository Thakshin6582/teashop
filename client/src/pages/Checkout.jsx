import { useLayoutEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useStore } from '../context/StoreContext'
import api from '../services/api'

export default function Checkout() {
  const { cart, subtotal, updateQuantity, clearCart } = useStore()
  const [complete, setComplete] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [confirmedTotal, setConfirmedTotal] = useState(0)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const [deliveryDetails, setDeliveryDetails] = useState(null)
  const shipping = subtotal >= 1500 || subtotal === 0 ? 0 : 99
  const total = subtotal + shipping

  useLayoutEffect(() => {
    if (complete) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [complete])

  const reviewOrder = event => {
    event.preventDefault()
    if (!cart.length) return
    setError('')
    const form = new FormData(event.currentTarget)
    setDeliveryDetails({
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      phone: form.get('phone'),
      address: form.get('address'),
      city: form.get('city'),
      postalCode: form.get('pin'),
    })
    setConfirmationOpen(true)
  }

  const placeOrder = async () => {
    if (!deliveryDetails || !cart.length) return
    setError('')
    setSubmitting(true)
    try {
      await api.post('/cart/sync', {
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          packSize: item.packSize || '50g',
        })),
      })
      const { data } = await api.post('/orders', {
        firstName: deliveryDetails.firstName,
        lastName: deliveryDetails.lastName,
        phone: deliveryDetails.phone,
        address: deliveryDetails.address,
        city: deliveryDetails.city,
        postal_code: deliveryDetails.postalCode,
        paymentMethod: 'cod',
      })
      setOrderNumber(data.data.orderNumber)
      setConfirmedTotal(total)
      setComplete(true)
      clearCart()
    } catch (apiError) {
      setError(apiError.message || 'Unable to place your order.')
    } finally {
      setSubmitting(false)
    }
  }
  if (complete) return (
    <>
      <Navbar confirmation />
      <main className="order-success order-success--confirmed" aria-labelledby="order-success-title">
        <span className="success-icon"><Check size={26} /></span>
        <span className="eyebrow">A lovely choice</span>
        <h1 id="order-success-title">Thank you<br />for your <em>order.</em></h1>
        <p>Your Cash on Delivery order is confirmed. We’ll prepare your tea with care.</p>
        <p className="order-success-amount"><span>Amount due on delivery</span><strong>₹{confirmedTotal.toLocaleString('en-IN')}</strong></p>
        <span className="order-number">{orderNumber ? `ORDER ${orderNumber}` : 'ORDER CONFIRMED'}</span>
        <Link to="/shop" className="text-link order-success-link">Back to the tea cabinet <ArrowRight size={15} /></Link>
      </main>
      <Footer />
    </>
  )
  if (!cart.length) return <><Navbar /><main className="empty-cart checkout-empty"><span className="eyebrow">Nothing to check out</span><h1>Your bag’s <em>empty.</em></h1><Link to="/shop" className="button button-dark">Find something lovely <ArrowRight size={16} /></Link></main><Footer /></>
  return (
    <>
      <Navbar />
      <main className="checkout-page">
        <div className="checkout-title"><span className="eyebrow">One last little thing</span><h1>Make it <em>yours.</em></h1><Link to="/cart"><ArrowLeft size={14} /> Back to your bag</Link></div>
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={reviewOrder}>
            {error && <div className="form-error">{error}</div>}
            <section className="checkout-section"><div className="checkout-section-title"><span>01</span><h2>Where should we send it?</h2></div><div className="form-grid"><label>First name<input name="firstName" required autoComplete="given-name" /></label><label>Last name<input name="lastName" required autoComplete="family-name" /></label><label className="full-field">Email address<input name="email" type="email" required autoComplete="email" /></label><label className="full-field">Address<input name="address" required autoComplete="street-address" /></label><label>City<input name="city" required autoComplete="address-level2" /></label><label>PIN code<input name="pin" inputMode="numeric" pattern="[0-9]{6}" required autoComplete="postal-code" /></label><label className="full-field">Phone number<input name="phone" type="tel" required autoComplete="tel" /></label></div></section>
            <section className="checkout-section"><div className="checkout-section-title"><span>02</span><h2>How would you like to pay?</h2></div><div className="payment-option"><input id="cod" type="radio" name="payment" value="cod" defaultChecked /><label htmlFor="cod"><span>Cash on delivery</span><small>Pay when your tea arrives</small></label><span>COD</span></div></section>
            <button className="button button-dark place-order" type="submit">Review my order · ₹{total} <ArrowRight size={16} /></button><p className="secure-note"><LockKeyhole size={13} /> You’ll confirm your order before it’s placed.</p>
          </form>
          <aside className="checkout-summary"><span className="eyebrow">Just for you</span><h2>Your <em>selection.</em></h2>{cart.map(item => <div className="checkout-line" key={item.variantId || item.id}><div className="checkout-product-thumb"><img src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=180&q=75`} alt="" /><span>{item.quantity}</span></div><span className="checkout-product-name">{item.name} · {item.packSize || '50g'}</span><strong>₹{item.price * item.quantity}</strong><div className="checkout-mini-qty"><button type="button" aria-label={`Decrease ${item.name}`} onClick={() => updateQuantity(item.variantId || item.id, -1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.name}`} onClick={() => updateQuantity(item.variantId || item.id, 1)}>+</button></div></div>)}<div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div><div className="summary-row"><span>Delivery</span><span>{shipping ? `₹${shipping}` : 'On us'}</span></div><div className="summary-total"><span>Total</span><strong>₹{total}</strong></div><p className="secure-note"><Check size={14} /> Packed fresh, made with care.</p></aside>
        </div>
        {confirmationOpen && deliveryDetails && (
          <div
            className="order-confirm-backdrop"
            onMouseDown={event => {
              if (!submitting && event.target === event.currentTarget) setConfirmationOpen(false)
            }}
          >
            <section className="order-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="order-confirm-title">
              <span className="eyebrow">One last look</span>
              <h2 id="order-confirm-title">Confirm your <em>order.</em></h2>
              <div className="order-confirm-delivery">
                <span>Delivering to</span>
                <strong>{deliveryDetails.firstName} {deliveryDetails.lastName}</strong>
                <p>{deliveryDetails.address}, {deliveryDetails.city} {deliveryDetails.postalCode}</p>
                <p>{deliveryDetails.phone}</p>
              </div>
              <div className="order-confirm-items">
                {cart.map(item => (
                  <div key={item.variantId || item.id}>
                    <span>{item.name} × {item.quantity}</span>
                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}
              </div>
              <div className="order-confirm-total"><span>Total</span><strong>₹{total}</strong></div>
              <p className="order-confirm-cod">Cash on delivery. No online payment is required now.</p>
              {error && <div className="form-error" role="alert">{error}</div>}
              <div className="order-confirm-actions">
                <button className="button button-outline" type="button" disabled={submitting} onClick={() => setConfirmationOpen(false)}>Edit details</button>
                <button className="button button-dark" type="button" disabled={submitting} onClick={placeOrder}>
                  {submitting ? 'Confirming…' : 'Confirm order'} <Check size={16} />
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
