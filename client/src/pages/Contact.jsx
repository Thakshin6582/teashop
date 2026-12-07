import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import api from '../services/api'

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [error,setError]=useState('')
  const [submitting,setSubmitting]=useState(false)
  return (
    <>
      <Navbar />
      <main className="contact-page">
        <div className="contact-heading"><span className="eyebrow">We’re all ears</span><h1>Say <em>hello.</em></h1><p>Tea question, kind thought, or just fancy a chat? Our little team would love to hear from you.</p><div className="contact-details"><a href="mailto:hello@teahouse.in"><Mail size={17} /> hello@teahouse.in</a><a href="tel:+911234567890"><Phone size={17} /> +91 12345 67890</a><span><MapPin size={17} /> Made with care in India</span></div></div>
        <form className="contact-form" onSubmit={async event => {
          event.preventDefault()
          setError('')
          setSubmitting(true)
          const form=new FormData(event.currentTarget)
          try {
            await api.post('/contact',{name:form.get('name'),email:form.get('email'),message:form.get('message')})
            setSubmitted(true)
            event.currentTarget.reset()
          } catch(apiError) { setError(apiError.message||'Unable to send your note.') }
          finally { setSubmitting(false) }
        }}>
          <span className="eyebrow">A note to the house</span><h2>What’s on your <em>mind?</em></h2>
          {submitted ? <div className="form-success">Thank you for your note. We’ll be in touch over a cup of tea.</div> : <>
            {error && <div className="form-error">{error}</div>}
            <label>Your name<input name="name" required placeholder="The name we should know you by" /></label>
            <label>Your email<input name="email" type="email" required placeholder="Where we can write back" /></label>
            <label>Your note<textarea name="message" rows="4" required placeholder="Tell us a little more…" /></label>
            <button type="submit" disabled={submitting} className="button button-dark">{submitting?'Sending…':'Send your note'} <ArrowRight size={16} /></button>
          </>}
        </form>
      </main>
      <Footer />
    </>
  )
}
