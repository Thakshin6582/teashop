import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useAuth } from '../context/AuthContext'

export default function Account({ register = false }) {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { user, loading, login, register: registerAccount } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || location.state?.from || '/'

  useEffect(() => {
    if (!loading && user) navigate(from, { replace: true })
  }, [from, loading, navigate, user])

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      if (register) await registerAccount(form.get('name'), form.get('email'), form.get('password'))
      else await login(form.get('email'), form.get('password'))
      navigate(from, { replace: true })
    } catch (apiError) {
      setError(apiError.message || 'Unable to complete this request.')
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <>
      <Navbar />
      <main className="account-page">
        <div className="account-image"><img src="https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=85" alt="A quiet cup of tea" /><span>There’s always time<br />for a good cup.</span></div>
        <div className="account-form-wrap"><Link className="account-back" to="/"><ArrowLeft size={15} /> Back to the house</Link><span className="eyebrow">{register ? 'A seat at our table' : 'A familiar little ritual'}</span><h1>{register ? <>Come on <em>in.</em></> : <>Welcome <em>back.</em></>}</h1><p>{register ? 'Create an account for a few lovely extras.' : 'Sign in to pick up where you left off.'}</p>
          <form onSubmit={handleSubmit}>
            {error && <div className="form-error">{error}</div>}
            {register && <label>Your name<input name="name" required autoComplete="name" placeholder="How should we call you?" /></label>}
            <label>Email address<input name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></label>
            <label>Password<div className="password-input"><input name="password" type={showPassword ? 'text' : 'password'} required minLength="8" autoComplete={register ? 'new-password' : 'current-password'} placeholder="At least 8 characters" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            <button type="submit" disabled={submitting} className="button button-dark account-submit">{submitting ? 'Please wait…' : register ? 'Create my account' : 'Sign in'} <ArrowRight size={16} /></button>
          </form>
          <div className="account-switch">{register ? 'Already a part of our house?' : 'New to Zip Royal Tea Stall?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></div>
        </div>
      </main>
      <Footer />
    </>
  )
}
