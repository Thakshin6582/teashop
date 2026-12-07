import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Heart, Minus, Plus, Star } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { imageUrl, products } from '../data/products'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function ProductDetails() {
  const { id } = useParams()
  const localProduct = products.find(item => String(item.id) === id)
  const [apiProduct, setApiProduct] = useState(null)
  const [productLoading, setProductLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [size, setSize] = useState('50g')
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsLoadError, setReviewsLoadError] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewError, setReviewError] = useState('')
  const { addToCart, wishlist, toggleWishlist } = useStore()
  const { user } = useAuth()
  const location = useLocation()
  const product = apiProduct || localProduct

  useEffect(() => {
    let active = true
    setProductLoading(true)
    setApiProduct(null)
    api.get(`/products/${encodeURIComponent(id)}`)
      .then(({ data }) => {
        if (active) setApiProduct(data.data)
      })
      .catch(() => {
        if (active) setApiProduct(null)
      })
      .finally(() => {
        if (active) setProductLoading(false)
      })
    return () => { active = false }
  }, [id])

  useEffect(() => {
    let active = true
    setProductLoading(true)
    setApiProduct(null)
    api.get(`/products/${encodeURIComponent(id)}`)
      .then(({ data }) => {
        if (active) setApiProduct(data.data)
      })
      .catch(() => {
        if (active) setApiProduct(null)
      })
      .finally(() => {
        if (active) setProductLoading(false)
      })
    return () => { active = false }
  }, [id])

  useEffect(() => {
    let active = true
    if (!product) {
      setReviews([])
      setReviewsLoading(false)
      return () => { active = false }
    }
    setReviewsLoading(true)
    setReviewsLoadError('')
    api.get(`/products/${encodeURIComponent(product.id)}/reviews`)
      .then(({ data }) => {
        if (active) setReviews(data.data)
      })
      .catch(error => {
        if (active) {
          setReviews([])
          setReviewsLoadError(error.message || 'Unable to load reviews.')
        }
      })
      .finally(() => {
        if (active) setReviewsLoading(false)
      })
    return () => { active = false }
  }, [product?.id])

  const submitReview = async event => {
    event.preventDefault()
    setReviewError('')
    setReviewMessage('')
    setReviewSubmitting(true)
    try {
      const { data } = await api.post('/reviews', {
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      })
      setReviews(current => [data.data, ...current.filter(review => review.id !== data.data.id)])
      setReviewTitle('')
      setReviewComment('')
      setReviewRating(5)
      setReviewMessage(data.message)
    } catch (error) {
      setReviewError(error.message || 'Unable to save your review.')
    } finally {
      setReviewSubmitting(false)
    }
  }

  if (!product && productLoading) return <><Navbar /><main className="route-loading"><span className="eyebrow">Finding your tea…</span></main><Footer /></>
  if (!product) return <><Navbar /><main className="not-found"><span className="eyebrow">A little detour</span><h1>Tea not found.</h1><Link to="/shop" className="button button-dark">Back to the tea cabinet <ArrowRight size={16} /></Link></main><Footer /></>
  const saved = wishlist.includes(product.id)
  const sizeMultiplier = { '50g': 1, '100g': 1.8, '250g': 4.1 }
  const selectedPrice = Math.round(product.price * sizeMultiplier[size])
  const averageReviewRating = reviews.length
    ? (reviews.reduce((total, review) => total + Number(review.rating), 0) / reviews.length).toFixed(1)
    : null
  return (
    <>
      <Navbar />
      <main className="product-detail-page">
        <div className="detail-breadcrumb"><Link to="/shop"><ArrowLeft size={14} /> Back to all teas</Link><span>Shop / {product.category} / {product.name}</span></div>
        <div className="detail-layout">
          <div className="detail-image reveal" data-reveal="left"><img src={imageUrl(product.image, 1300)} alt={`${product.name} tea leaves and brew`} /><span className="detail-image-note">A moment, steeped just right.</span></div>
          <div className="detail-info reveal" data-reveal="right"><span className="eyebrow">{product.kind} · {product.tag}</span><h1>{product.name}</h1><div className="detail-rating"><span><Star size={15} fill="currentColor" /> {product.rating}</span><span>Small-batch, thoughtfully packed</span></div><p className="detail-description">{product.detail}</p><div className="detail-price">₹{selectedPrice}<span> / {size}</span></div><p className="detail-size-note">Choose your pouch size</p><div className="size-options">{Object.entries(sizeMultiplier).map(([label, multiplier]) => <button key={label} className={size === label ? 'active' : ''} aria-pressed={size === label} onClick={() => setSize(label)}>{label} <span>₹{Math.round(product.price * multiplier)}</span></button>)}</div><div className="detail-buy-row"><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}><Plus size={15} /></button></div><button className="button button-dark add-to-bag" onClick={() => addToCart({ ...product, price: selectedPrice, packSize: size, variantId: `${product.id}-${size}` }, quantity)}>Add to bag — ₹{selectedPrice * quantity}<ArrowRight size={16} /></button><button className={`detail-wish ${saved ? 'is-saved' : ''}`} aria-label="Toggle wishlist" onClick={() => toggleWishlist(product.id)}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button></div><div className="detail-delivery"><Check size={16} /><span>Free delivery on orders over ₹1,500</span></div><div className="detail-accordions"><details open><summary>What’s inside</summary><p>{product.ingredients}</p></details><details><summary>Make a lovely cup</summary><p>{product.brew}. Use freshly drawn water and give the leaves a little room to unfurl.</p></details><details><summary>From our gardens</summary><p>Carefully sourced in small batches and packed fresh, so every cup arrives full of character.</p></details></div></div>
        </div>
        <section className="product-reviews reveal" data-reveal="up">
          <div className="section-heading">
            <div><span className="eyebrow">From tea lovers</span><h2>Notes on <em>{product.name}.</em></h2></div>
            <span className="reviews-summary">{averageReviewRating ? `${averageReviewRating} average · ` : ''}{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
          </div>
          <div className="reviews-layout">
            <div className="review-list">
              {reviewsLoading && <p className="reviews-empty">Loading reviews…</p>}
              {!reviewsLoading && reviewsLoadError && <p className="form-error" role="alert">{reviewsLoadError}</p>}
              {!reviewsLoading && !reviewsLoadError && reviews.length === 0 && <p className="reviews-empty">No reviews yet. Be the first to share a thought.</p>}
              {reviews.map(review => (
                <article className="review-card" key={review.id}>
                  <div className="review-card-heading">
                    <span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} fill={index < review.rating ? 'currentColor' : 'none'} />)}
                    </span>
                    <time>{new Date(review.created_at).toLocaleDateString()}</time>
                  </div>
                  {review.title && <h3>{review.title}</h3>}
                  <p>{review.comment}</p>
                  <span className="reviewer-name">{review.reviewer_name}</span>
                </article>
              ))}
            </div>
            <div className="review-form-panel">
              <span className="eyebrow">Your cup, your words</span>
              <h3>Leave a review</h3>
              {user ? (
                <form onSubmit={submitReview}>
                  <div className="review-rating-picker" aria-label="Choose a rating">
                    <span>Your rating</span>
                    <div>{[1, 2, 3, 4, 5].map(rating => (
                      <button key={rating} type="button" aria-label={`${rating} star${rating === 1 ? '' : 's'}`} aria-pressed={reviewRating === rating} onClick={() => setReviewRating(rating)}>
                        <Star size={20} fill={rating <= reviewRating ? 'currentColor' : 'none'} />
                      </button>
                    ))}</div>
                  </div>
                  <label>Title (optional)<input value={reviewTitle} maxLength={180} onChange={event => setReviewTitle(event.target.value)} placeholder="A few words about your tea" /></label>
                  <label>Your review<textarea value={reviewComment} required minLength={5} maxLength={2000} rows={4} onChange={event => setReviewComment(event.target.value)} placeholder="What did you think of this tea?" /></label>
                  {reviewError && <div className="form-error" role="alert">{reviewError}</div>}
                  {reviewMessage && <div className="form-success" role="status">{reviewMessage}</div>}
                  <button className="button button-dark" type="submit" disabled={reviewSubmitting}>{reviewSubmitting ? 'Saving…' : 'Submit review'} <ArrowRight size={15} /></button>
                  <p className="review-form-note">One review per account; submitting again updates yours.</p>
                </form>
              ) : (
                <div className="review-signin-prompt">
                  <p>Sign in to share your experience with this tea.</p>
                  <Link className="button button-outline" to="/login" state={{ from: location.pathname }}>Sign in to review <ArrowRight size={15} /></Link>
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="related-products"><div className="section-heading reveal" data-reveal="up"><div><span className="eyebrow">A few more to love</span><h2>Keep the <em>kettle on.</em></h2></div><Link to="/shop" className="text-link">All teas <ArrowRight size={15} /></Link></div><div className="product-grid">{products.filter(item => item.id !== product.id).slice(0, 4).map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}</div></section>
      </main>
      <Footer />
    </>
  )
}
