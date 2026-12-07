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
  return null
}

export default function App() {
  const location = useLocation()
  return (
    <>
        <ScrollManager />
        <div className="route-transition" key={location.pathname}>
          <Suspense fallback={<main className="route-loading"><img className="loading-brand-logo" src="/zip-royal-logo.png" alt="Zip Royal Tea Stall" /><span className="eyebrow">A moment, steeping…</span></main>}>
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
