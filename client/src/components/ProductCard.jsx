import { useEffect, useState } from 'react'
import { Check, Heart, MoveUpRight, ShoppingBag, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, wishlist, toggleWishlist } = useStore()
  const [added, setAdded] = useState(false)
  const saved = wishlist.includes(product.id)

  useEffect(() => {
    if (!added) return undefined
    const timeout = window.setTimeout(() => setAdded(false), 1100)
    return () => window.clearTimeout(timeout)
  }, [added])

  return (
    <article className="product-card reveal" data-reveal="up" style={{ '--card-index': index, '--reveal-delay': `${index * 65}ms` }}>
      <div className="product-photo-wrap">
        <Link to={`/product/${product.id}`} className="product-photo">
          <img src={imageUrl(product.image, 700)} alt={`${product.name} tea`} loading="lazy" />
        </Link>
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <button className={`wish-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} onClick={() => toggleWishlist(product.id)}>
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className={`quick-add ${added ? 'is-added' : ''}`} onClick={() => {
          addToCart(product)
          setAdded(true)
        }}>{added ? <Check size={15} /> : <ShoppingBag size={15} />}{added ? 'Added to bag' : 'Add to bag'}</button>
      </div>
      <div className="product-info">
        <div className="product-title-line">
          <div><span className="product-kind">{product.kind}</span><Link to={`/product/${product.id}`}><h3>{product.name}</h3></Link></div>
          <span className="product-price">₹{product.price}</span>
        </div>
        <p>{product.description}</p>
        <div className="product-rating"><Star size={13} fill="currentColor" /> {product.rating} <span>·</span> <span>25g / 50g / 100g</span><Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><MoveUpRight size={16} /></Link></div>
      </div>
    </article>
  )
}
