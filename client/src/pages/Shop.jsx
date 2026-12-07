import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownUp, SlidersHorizontal } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { categories, products } from '../data/products'
import api from '../services/api'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(1000)
  const [apiProducts,setApiProducts]=useState(null)
  useEffect(()=>{
    api.get('/products',{params:{search:params.get('q')||'',sort}})
      .then(({data})=>setApiProducts(data.data))
      .catch(()=>setApiProducts(null))
  },[])
  const sourceProducts=apiProducts||products
  const selected = params.get('category') || 'All teas'
  const search = params.get('q') || ''
  const filtered = useMemo(() => {
    let result = sourceProducts.filter(product =>
      (selected === 'All teas' || product.category === selected) &&
      product.price <= maxPrice &&
      `${product.name} ${product.kind} ${product.description}`.toLowerCase().includes(search.toLowerCase()))
    if (sort === 'price-low') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'rating') result = [...result].sort((a, b) => b.rating - a.rating)
    return result
  }, [selected, maxPrice, sort, search, sourceProducts])

  return (
    <>
      <Navbar />
      <main className="shop-page">
        <div className="shop-intro reveal" data-reveal="up"><span className="eyebrow">A good place to begin</span><h1>Find your <em>favourite.</em></h1><p>Small-batch teas for everyday rituals and the moments in between.</p><div className="shop-breadcrumb">Home <span>/</span> Shop</div></div>
        <div className="shop-layout">
          <aside className="shop-filters">
            <div className="filter-title"><SlidersHorizontal size={16} /> Refine your search</div>
            <div className="filter-group"><span className="filter-label">Tea cabinet</span><button className={selected === 'All teas' ? 'selected' : ''} onClick={() => setParams({})}>All teas <span>{products.length}</span></button>{categories.map(category => <button key={category.name} className={selected === category.name ? 'selected' : ''} onClick={() => setParams({ category: category.name })}>{category.name}<span>{products.filter(p => p.category === category.name).length}</span></button>)}</div>
            <div className="filter-group price-filter"><span className="filter-label">A little budget</span><input aria-label="Maximum price" type="range" min="400" max="1000" step="20" value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} /><div className="price-range"><span>₹400</span><span>Up to ₹{maxPrice}</span></div></div>
            <div className="filter-note"><span>☼</span><p>Every tea is packed fresh, in recyclable packaging.</p></div>
          </aside>
          <section className="shop-results">
            <div className="shop-toolbar"><span>{filtered.length} lovely {filtered.length === 1 ? 'tea' : 'teas'}{search && ` for “${search}”`}</span><label><ArrowDownUp size={15} /><span>Sort by</span><select aria-label="Sort products" value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label></div>
            {filtered.length ? <div className="product-grid shop-product-grid">{filtered.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-results"><span>Nothing steeping here just yet.</span><button className="text-link" onClick={() => { setParams({}); setMaxPrice(1000) }}>Clear filters</button></div>}
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
