import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Menu, Search, ShoppingBag, Sparkles, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ confirmation = false }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [cartBump, setCartBump] = useState(false)
  const { cartCount } = useStore()
  const { user, logout } = useAuth()
  const [authError, setAuthError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'
  const isAccount = location.pathname === '/login' || location.pathname === '/register'

  useEffect(() => {
    if (!cartCount) return undefined
    setCartBump(true)
    const timeout = window.setTimeout(() => setCartBump(false), 450)
    return () => window.clearTimeout(timeout)
  }, [cartCount])

  const handleLogout = async () => {
    setAuthError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setAuthError(error.message || 'Unable to sign out. Please try again.')
    }
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    setMenuOpen(false)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [location.pathname])

  const links = [
    ['Home', '/'],
    ['Menu', '/shop'],
    ['Our story', '/about'],
    ['Gallery', '/#gallery'],
    ['Reviews', '/#reviews'],
    ['Contact', '/contact'],
  ]

  return (
    <header className={`site-header ${isHome ? 'home-header' : ''} ${isAccount ? 'account-header' : ''} ${confirmation ? 'confirmation-header' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-shell">
        {!isAccount && (
          <button className={`icon-button mobile-menu-toggle ${menuOpen ? 'is-open' : ''}`} aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}
        {isAccount
          ? <span className="brand-lockup" aria-label="Zip Royal Tea Stall"><span className="brand-name">ZIP ROYAL<small>TEA STALL</small></span></span>
          : <Link to="/" className="brand-lockup" aria-label="Zip Royal Tea Stall home"><span className="brand-name">ZIP ROYAL<small>TEA STALL</small></span></Link>}
        {!isAccount && (
          <>
            <nav className={`main-nav ${menuOpen ? 'menu-open' : ''}`} aria-label="Main navigation">
              {links.map(([label, to]) => (
                <NavLink
                  key={label}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => {
                    const targetHash = to.includes('#') ? `#${to.split('#')[1]}` : ''
                    const active = targetHash ? location.hash === targetHash : isActive && (to !== '/' || !location.hash)
                    return active ? 'active' : ''
                  }}
                  onClick={() => setMenuOpen(false)}
                >{label}</NavLink>
              ))}
            </nav>
            <div className="nav-actions">
              <button className="icon-button search-toggle" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} strokeWidth={1.6} /></button>
              <Link className="icon-button bag-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}>
                <ShoppingBag size={19} strokeWidth={1.6} />{cartCount > 0 && <span className={`bag-count ${cartBump ? 'is-bumping' : ''}`}>{cartCount}</span>}
              </Link>
              {user ? <>
                <span className="nav-greeting"><Sparkles size={14} aria-hidden="true" />Hi, {user.name.split(/\s+/)[0]}</span>
                <button type="button" className="nav-account nav-signout" onClick={handleLogout}>Sign out</button>
              </> : <Link className="nav-account" to="/login">Sign in</Link>}
              <Link className="nav-order" to="/shop">Order now <ArrowRight size={14} /></Link>
            </div>
          </>
        )}
      </div>
      {authError && <div className="nav-auth-error" role="status">{authError}</div>}
      {searchOpen && !isAccount && (
        <form className="search-panel" onSubmit={event => {
          event.preventDefault()
          setSearchOpen(false)
          navigate(`/shop?q=${encodeURIComponent(query)}`)
        }}>
          <Search size={18} />
          <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Find your new favourite…" aria-label="Search tea" />
          <button type="submit">Search</button>
          <button className="icon-button" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X size={18} /></button>
        </form>
      )}
    </header>
  )
}
