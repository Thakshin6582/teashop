import { useState } from 'react'
import { ArrowRight, ArrowUp, Instagram, Facebook, Youtube } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false)
  const handleNewsletter = event => {
    event.preventDefault()
    const form = event.currentTarget
    form.reset()
    setSubscribed(true)
  }
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-signup reveal" data-reveal="up">
          <span className="eyebrow">A note from us</span>
          <h2>Good things<br /><em>steep slowly.</em></h2>
          <p>Join our little tea circle for seasonal stories, thoughtful rituals and 10% off your first order.</p>
          <form className="newsletter-form" onSubmit={handleNewsletter}>
            <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
            <input id="newsletter-email" type="email" placeholder="Your email address" required />
            <button type="submit" aria-label="Subscribe to newsletter"><ArrowRight size={19} /></button>
          </form>
          {subscribed && <span className="newsletter-success" role="status">You’re on the list. A little lovely is headed your way.</span>}
        </div>
        <div className="footer-column reveal" data-reveal="up"><span className="footer-heading">Explore</span><Link to="/shop">All teas</Link><Link to="/shop?category=Green%20Tea">Green tea</Link><Link to="/shop?category=Black%20Tea">Black tea</Link><Link to="/shop?category=Herbal%20Tea">Herbal infusions</Link><Link to="/shop?category=Masala%20Chai">Masala chai</Link></div>
        <div className="footer-column reveal" data-reveal="up"><span className="footer-heading">The House</span><Link to="/about">Our story</Link><Link to="/contact">Get in touch</Link><Link to="/login">My account</Link><Link to="/cart">Your bag</Link></div>
        <div className="footer-column footer-contact reveal" data-reveal="up"><span className="footer-heading">Say hello</span><a href="mailto:hello@teahouse.in">hello@teahouse.in</a><p>Thoughtfully packed in India.<br />Made to be shared, wherever you are.</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram"><Instagram size={17} /></a><a href="https://facebook.com" aria-label="Facebook"><Facebook size={17} /></a><a href="https://youtube.com" aria-label="YouTube"><Youtube size={18} /></a></div></div>
      </div>
      <div className="footer-bottom"><Link to="/" className="footer-wordmark">Zip Royal</Link><span>© {new Date().getFullYear()} Zip Royal Tea Stall.</span><span>Made with care, steeped with love.</span><button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0 })}>Back to top <ArrowUp size={14} /></button></div>
    </footer>
  )
}
