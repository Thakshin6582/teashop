import { Heart, MoveUpRight, ShoppingBag, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../data/products'
import { useStore } from '../context/StoreContext'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, wishlist, toggleWishlist } = useStore()
  const saved = wishlist.includes(product.id)
  return (
    <article className="product-card" style={{ '--card-index': index }}>
      <div className="product-photo-wrap">
        <Link to={`/product/${product.id}`} className="product-photo">
          <img src={imageUrl(product.image, 700)} alt={`${product.name} tea`} loading="lazy" />
        </Link>
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <button className={`wish-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} onClick={() => toggleWishlist(product.id)}>
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className="quick-add" onClick={() => addToCart(product)}><ShoppingBag size={15} /> Add to bag</button>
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
