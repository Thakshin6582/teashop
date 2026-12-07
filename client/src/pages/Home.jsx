import { Suspense, lazy, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Leaf, PackageCheck, Play, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { categories, imageUrl } from '../data/products'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const Tea3DModel = lazy(() => new Promise(resolve => {
  const load = () => import('../components/Tea3DModel.jsx').then(resolve)
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(load, { timeout: 1800 })
  else window.setTimeout(load, 450)
}))

export default function Home() {
  const { user } = useAuth()
  const [reviewIndex, setReviewIndex] = useState(0)
  const [siteReviews, setSiteReviews] = useState([])
  const [siteReviewsLoading, setSiteReviewsLoading] = useState(true)
  const [siteReviewError, setSiteReviewError] = useState('')
  const [siteReviewMessage, setSiteReviewMessage] = useState('')
  const [reviewFormOpen, setReviewFormOpen] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)

  useEffect(() => {
    api.get('/site-reviews')
      .then(({ data }) => setSiteReviews(data.data))
      .catch(error => setSiteReviewError(error.message || 'Website reviews could not be loaded.'))
      .finally(() => setSiteReviewsLoading(false))
  }, [])

  const activeReview = siteReviews[reviewIndex]

  async function submitSiteReview(event) {
    event.preventDefault()
    setReviewSubmitting(true)
    setSiteReviewError('')
    setSiteReviewMessage('')
    try {
      const { data } = await api.post('/site-reviews', {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      })
      setSiteReviews(current => [data.data, ...current.filter(review => review.id !== data.data.id).slice(0, 29)])
      setReviewIndex(0)
      setReviewTitle('')
      setReviewComment('')
      setReviewRating(5)
      setReviewFormOpen(false)
      setSiteReviewMessage(data.message)
    } catch (error) {
      setSiteReviewError(error.message || 'Your review could not be saved. Please try again.')
    } finally {
      setReviewSubmitting(false)
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="hero-section cafe-hero">
          <div className="hero-grain" />
          <div className="hero-photo" aria-hidden="true" />
          <div className="hero-copy">
            <motion.span className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>Good tea. Good mood.</motion.span>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.8 }}><span className="hero-title-lede">Welcome to</span><span className="hero-brand-lockup"><span className="hero-title-main">Zip Royal</span><span className="hero-title-tag">TEA STALL</span></span></motion.h1>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>Sip a little happiness in every cup,<br className="desktop-break" /> thoughtfully sourced and steeped with love.</motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.48 }}>
              <Link to="/shop" className="button button-dark">Explore menu <ArrowRight size={16} /></Link>
              <Link to="/about" className="button button-video"><Play size={13} fill="currentColor" /> Our story</Link>
            </motion.div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>AM</span><span>RK</span><span>PS</span><span>+</span></div>
              <div><strong>10K+</strong><span>Happy tea lovers</span></div>
            </div>
          </div>
          <div className="hero-art">
            <span className="hero-leaf hero-leaf-one" aria-hidden="true" />
            <span className="hero-leaf hero-leaf-two" aria-hidden="true" />
            <span className="hero-leaf hero-leaf-three" aria-hidden="true" />
            <Suspense fallback={<div className="hero-model-placeholder" />}>
              <Tea3DModel />
            </Suspense>
            <div className="hero-table-note">A LITTLE RITUAL, MADE FOR YOU</div>
          </div>
          <a className="hero-scroll" href="#menu"><span>Scroll to discover</span><ArrowDown size={15} /></a>
          <div className="hero-side-index">01 — 06</div>
        </section>

        <section className="promise-strip reveal" data-reveal="up">
          <div><Leaf size={17} /><span>Whole leaf, always</span></div><i />
          <div><Sparkles size={17} /><span>Nothing artificial</span></div><i />
          <div><PackageCheck size={17} /><span>Packed with care</span></div><i />
          <div><ShieldCheck size={17} /><span>Goodness guaranteed</span></div>
        </section>

        <section className="section collection-section" id="menu">
          <div className="section-heading reveal" data-reveal="up">
            <div><span className="eyebrow">Find your kind of lovely</span><h2>A tea for every <em>you.</em></h2></div>
            <Link to="/shop" className="text-link">Explore all teas <ArrowUpRight size={15} /></Link>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link to={`/shop?category=${encodeURIComponent(category.name)}`} className={`category-card category-${index + 1} reveal`} data-reveal="scale" style={{ '--reveal-delay': `${index * 75}ms` }} key={category.name}>
                <img src={imageUrl(category.image, 700)} alt="" loading="lazy" />
                <span className="category-number">0{index + 1}</span>
                <div className="category-meta"><div><h3>{category.name}</h3><span>{category.note}</span></div><span className="round-arrow"><ArrowUpRight size={17} /></span></div>
              </Link>
            ))}
          </div>
        </section>

        <section className="story-section" id="about">
          <div className="story-image reveal" data-reveal="left"><img src={imageUrl('photo-1594631252845-29fc4cc8cde9', 1200)} alt="Morning light falling across a tea plantation" loading="lazy" /><span className="image-caption">A quiet morning in the gardens of Assam</span><span className="story-stamp">GROWN<br />WITH<br />INTENTION</span></div>
          <div className="story-copy reveal" data-reveal="right">
            <span className="eyebrow">From nature, with care</span>
            <h2>Good tea begins<br />long before <em>the kettle.</em></h2>
            <p>We work with small gardens and the people who know every leaf by heart. Harvested at its own pace, handled gently, and never hurried to your cup.</p>
            <Link to="/about" className="button button-outline">A little about us <ArrowRight size={16} /></Link>
            <div className="story-signature">From our gardens to your table <span>— Zip Royal</span></div>
          </div>
        </section>

        <section className="why-section section">
          <div className="why-heading reveal" data-reveal="left"><span className="eyebrow">The Zip Royal way</span><h2>Thoughtful in<br /><em>every detail.</em></h2><p>Because a better cup begins with better choices.</p></div>
          <div className="benefit-grid">
            {[
              [Leaf, 'Naturally good', 'No artificial flavours. Just lovely, honest ingredients.'],
              [Sparkles, 'Picked with purpose', 'Small batches from gardens we know by name.'],
              [ShieldCheck, 'Quality, always', 'Every blend tasted, tested and made to be shared.'],
              [PackageCheck, 'At your doorstep', 'Packed with care and sent fresh from our house.'],
            ].map(([Icon, title, copy], i) => <div className="benefit-card reveal" data-reveal="up" style={{ '--reveal-delay': `${i * 80}ms` }} key={title}><span className="benefit-index">0{i + 1}</span><Icon size={22} strokeWidth={1.4} /><h3>{title}</h3><p>{copy}</p></div>)}
          </div>
        </section>

        <section className="testimonial-section reveal" data-reveal="scale" id="reviews">
          <div className="testimonial-decor">“</div>
          <span className="eyebrow">Notes from our tea table</span>
          {siteReviewsLoading ? <p className="site-reviews-empty">Gathering our customers’ reviews…</p> : activeReview ? (
            <>
              <div className="stars" aria-label={`${activeReview.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => <Star key={i} style={{ fill: i < activeReview.rating ? 'currentColor' : 'none' }} />)}
              </div>
              {activeReview.title && <h2 className="site-review-title">{activeReview.title}</h2>}
              <blockquote>{activeReview.comment}</blockquote>
              <div className="review-author">
                <span className="review-avatar">{activeReview.reviewer_name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</span>
                <div><strong>{activeReview.reviewer_name}</strong><span>Zip Royal customer</span></div>
              </div>
              {siteReviews.length > 1 && <div className="review-controls">
                {siteReviews.map((review, i) => <button key={review.id} onClick={() => setReviewIndex(i)} aria-label={`Read review by ${review.reviewer_name}`} className={i === reviewIndex ? 'active' : ''} />)}
              </div>}
            </>
          ) : !siteReviewError && <p className="site-reviews-empty">No website reviews yet. Be the first to share what you think.</p>}

          {user ? (
            <button type="button" className="button button-outline site-review-trigger" onClick={() => { setReviewFormOpen(open => !open); setSiteReviewMessage('') }}>
              {reviewFormOpen ? 'Close review form' : 'Share your experience'}
            </button>
          ) : <Link className="button button-outline site-review-trigger" to="/login" state={{ from: '/' }}>Sign in to share a review</Link>}

          {reviewFormOpen && user && <form className="review-form-panel website-review-form" onSubmit={submitSiteReview}>
            <span className="eyebrow">Your Zip Royal review</span>
            <h3>How was your experience?</h3>
            <div className="review-rating-picker">
              <span>Your rating</span>
              <div>{Array.from({ length: 5 }, (_, i) => <button key={i} type="button" onClick={() => setReviewRating(i + 1)} aria-label={`${i + 1} star${i ? 's' : ''}`} aria-pressed={reviewRating === i + 1}><Star size={19} fill={i < reviewRating ? 'currentColor' : 'none'} /></button>)}</div>
            </div>
            <label>Title (optional)<input value={reviewTitle} onChange={event => setReviewTitle(event.target.value)} maxLength={180} /></label>
            <label>Your review<textarea value={reviewComment} onChange={event => setReviewComment(event.target.value)} minLength={5} maxLength={2000} rows={4} required /></label>
            <button className="button button-dark" type="submit" disabled={reviewSubmitting}>{reviewSubmitting ? 'Saving…' : 'Post website review'} <ArrowRight size={15} /></button>
          </form>}
          {siteReviewMessage && <p className="site-review-message" role="status">{siteReviewMessage}</p>}
          {siteReviewError && <p className="site-review-error" role="alert">{siteReviewError}</p>}
        </section>

        <section className="tea-gallery section" id="gallery">
          <div className="section-heading reveal" data-reveal="up">
            <div><span className="eyebrow">A closer look around the house</span><h2>Little moments, <em>well steeped.</em></h2></div>
            <Link to="/shop" className="text-link">Find your cup <ArrowUpRight size={15} /></Link>
          </div>
          <div className="tea-gallery-grid">
            {[
              { title: 'The first pour', image: 'photo-1576092768241-dec231879fc3', category: 'Black Tea' },
              { title: 'Leaves in the light', image: 'photo-1515823064-d6e0c04616a7', category: 'Green Tea' },
              { title: 'A softer evening', image: 'photo-1563911892437-1feda0179e1b', category: 'Herbal Tea' },
              { title: 'Spice & everything nice', image: 'photo-1544787219-7f47ccb76574', category: 'Masala Chai' },
            ].map((item, index) => (
              <Link to={`/shop?category=${encodeURIComponent(item.category)}`} className={`tea-gallery-tile gallery-tile-${index + 1} reveal`} data-reveal="up" style={{ '--reveal-delay': `${index * 75}ms` }} key={item.title}>
                <img src={imageUrl(item.image, 750)} alt={item.title} loading="lazy" />
                <span>0{index + 1} / {item.title}</span>
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </section>

        <section className="journal-banner" id="journal">
          <div className="journal-art reveal" data-reveal="left"><img src={imageUrl('photo-1544787219-7f47ccb76574', 1000)} alt="A freshly poured cup of tea" loading="lazy" /></div>
          <div className="journal-copy reveal" data-reveal="right"><span className="eyebrow">The art of a slower day</span><h2>Put the kettle on.<br /><em>Stay a little.</em></h2><p>A good cup is never just a cup. It’s a pause, a catch-up, a moment that’s yours.</p><Link to="/shop" className="button button-dark">Find your next cup <ArrowRight size={16} /></Link></div>
          <span className="journal-side">A MOMENT OF YOUR OWN · {new Date().getFullYear()}</span>
        </section>
      </main>
      <Footer />
    </>
  )
}
