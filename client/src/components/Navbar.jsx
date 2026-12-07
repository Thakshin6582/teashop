import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { cartCount } = useStore()
  const { user, logout } = useAuth()
  const [authError, setAuthError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'
  const handleLogout = async () => {
    setAuthError('')
    try {
      await logout()
      navigate('/', { replace: true })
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
    <header className={`site-header ${isHome ? 'home-header' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-shell">
        <button className="icon-button mobile-menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link to="/" className="brand-lockup" aria-label="Zip Royal Tea Stall home">
          <img className="brand-logo-image" src="/zip-royal-logo.png" alt="" />
          <span className="brand-name">ZIP ROYAL<small>TEA STALL</small></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? 'menu-open' : ''}`} aria-label="Main navigation">
          {links.map(([label, to]) => (
            <NavLink key={label} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="icon-button search-toggle" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} strokeWidth={1.6} /></button>
          <Link className="icon-button bag-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={19} strokeWidth={1.6} />{cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </Link>
          {user ? <>
            <span className="nav-account">Hi, {user.name.split(/\s+/)[0]}</span>
            <button type="button" className="nav-account nav-signout" onClick={handleLogout}>Sign out</button>
          </> : <Link className="nav-account" to="/login">Sign in</Link>}
          <Link className="nav-order" to="/shop">Order now <ArrowRight size={14} /></Link>
        </div>
      </div>
      {authError && <div className="nav-auth-error" role="status">{authError}</div>}
      {searchOpen && (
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
