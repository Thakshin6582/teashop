import { ArrowRight, Leaf, Sparkles, Sprout, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { imageUrl } from '../data/products'

export default function About() {
  return (
    <>
      <Navbar />
      <main className="about-page">
        <section className="about-hero"><span className="eyebrow">A house built around a cup</span><h1>From nature<br />to <em>your cup.</em></h1><p>We believe the best things happen when we slow down. Tea is our invitation to do just that.</p><span className="about-hero-mark">ZR<br />TEA STALL</span></section>
        <div className="about-wide-image"><img src={imageUrl('photo-1594631252845-29fc4cc8cde9', 1600)} alt="Tea gardens at first light" /><span>THE TEA GARDENS · ASSAM, INDIA</span></div>
        <section className="about-story">
          <div className="about-story-side"><span className="eyebrow">A thought worth sharing</span><span className="vertical-note">ROOTED IN THE EVERYDAY</span></div>
          <div><h2>Not just tea.<br /><em>A way of being.</em></h2><p>Zip Royal Tea Stall began with a simple thought: what if the everyday cup felt a little more special? We started visiting gardens across India, learning from the people who grow tea with care, and tasting our way to blends that feel like home.</p><p>Today, we still work in small batches. We still choose whole leaves over shortcuts. And we still believe that making someone a cup of tea is one of the loveliest things you can do.</p><Link to="/shop" className="text-link">Find a tea to call yours <ArrowRight size={15} /></Link></div>
          <div className="about-story-quote">“A good cup asks nothing of you but to be here.”</div>
        </section>
        <section className="about-values">
          <div className="about-values-heading"><span className="eyebrow">What we hold dear</span><h2>Care in every<br /><em>little thing.</em></h2></div>
          <div className="value-list">
            <article><span>01</span><Sprout size={20} /><div><h3>Grown with intention</h3><p>We source from gardens that respect the land and the people who tend it.</p></div></article>
            <article><span>02</span><Leaf size={20} /><div><h3>Leaves, not shortcuts</h3><p>Whole leaf teas, honest ingredients and no artificial anything.</p></div></article>
            <article><span>03</span><Sparkles size={20} /><div><h3>Small batch, always</h3><p>Blended and packed in considered quantities, so every cup arrives fresh.</p></div></article>
            <article><span>04</span><Sun size={20} /><div><h3>Made for the moment</h3><p>Good tea should fit into real life, wherever your day takes you.</p></div></article>
          </div>
        </section>
        <section className="about-end"><span className="eyebrow">Come sit with us</span><h2>There’s always room<br />for <em>one more cup.</em></h2><Link to="/shop" className="button button-dark">Find your tea <ArrowRight size={16} /></Link></section>
      </main>
      <Footer />
    </>
  )
}
