import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'

const Home = lazy(() => import('./pages/Home.jsx'))
const Shop = lazy(() => import('./pages/Shop.jsx'))
const ProductDetails = lazy(() => import('./pages/ProductDetails.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))

function ScrollManager() {
  const location = useLocation()
  useEffect(() => {
    if (location.hash) {
      window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50)
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [location.pathname, location.hash])

  useEffect(() => {
    const routeRoot = document.querySelector('.route-transition')
    if (!routeRoot) return undefined

    const revealObserver = 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          revealObserver.unobserve(entry.target)
        })
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
      : null

    const observeRevealElements = node => {
      if (node.nodeType !== Node.ELEMENT_NODE) return
      if (node.matches('[data-reveal]')) revealObserver?.observe(node)
      node.querySelectorAll('[data-reveal]').forEach(element => revealObserver?.observe(element))
      if (!revealObserver) {
        if (node.matches('[data-reveal]')) node.classList.add('is-visible')
        node.querySelectorAll('[data-reveal]').forEach(element => element.classList.add('is-visible'))
      }
    }

    routeRoot.querySelectorAll('[data-reveal]').forEach(element => revealObserver?.observe(element))
    if (!revealObserver) routeRoot.querySelectorAll('[data-reveal]').forEach(element => element.classList.add('is-visible'))

    const mutationObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(observeRevealElements))
    })
    mutationObserver.observe(routeRoot, { childList: true, subtree: true })

    return () => {
      mutationObserver.disconnect()
      revealObserver?.disconnect()
    }
  }, [location.pathname])

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0
        document.documentElement.style.setProperty('--scroll-progress', String(Math.max(0, Math.min(1, progress))))
      })
    }
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    updateProgress()
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      cancelAnimationFrame(frame)
    }
  }, [])

  return null
}

export default function App() {
  const location = useLocation()
  return (
    <>
        <ScrollManager />
        <div className="scroll-progress" aria-hidden="true" />
        <div className="route-transition" key={location.pathname}>
          <Suspense fallback={<main className="route-loading"><span className="eyebrow">A moment, steeping…</span></main>}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Account />} />
              <Route path="/register" element={<Account register />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </div>
    </>
  )
}
