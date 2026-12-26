import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Leaf, BadgePercent, Truck, ShieldCheck,
  Search, ShoppingBag, CreditCard, PackageCheck, ArrowRight, Tag,
  Sparkles, Egg, Wheat, Carrot, Apple, Milk, Croissant, ShoppingBasket, Star
} from "lucide-react";
import api from "../api";
import { ProductCard, money, discountPercent } from "../components/UI";
import { ProductGridSkeleton } from "../components/Skeletons";

const HERO_SLIDES = [
  {
    eyebrow: "Farm-Fresh Marketplace",
    title: "Fresh groceries, thoughtfully delivered.",
    description: "Discover seasonal produce, organic pantry staples, and everyday essentials sourced from local stores you trust.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e",
    accent: "Picked This Morning",
    meta: "4.9★ Rated Local Stores"
  },
  {
    eyebrow: "Smart Weekly Savings",
    title: "Fill your basket for less every week.",
    description: "Grab real-time discounts on fresh vegetables, dairy, rice, and breakfast favourites with transparent pricing.",
    image: "https://images.unsplash.com/photo-1543168256-418811576931",
    accent: "Member Deals",
    meta: "Free delivery over ৳1,000"
  },
  {
    eyebrow: "Fast Doorstep Delivery",
    title: "From neighbourhood aisles to your kitchen.",
    description: "Track every order live from store confirmation to arrival — fresh, chilled, and carefully packed.",
    image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc",
    accent: "Express Dispatch",
    meta: "Same-day city delivery"
  }
];

const CATEGORY_META = [
  { name: "Eggs", Icon: Egg, bg: "#fff7e6", color: "#c27803" },
  { name: "Rice", Icon: Wheat, bg: "#f4f2e8", color: "#6d5f2f" },
  { name: "Vegetables", Icon: Carrot, bg: "#ebf7ef", color: "#156d3f" },
  { name: "Fruits", Icon: Apple, bg: "#fff0ed", color: "#c24136" },
  { name: "Dairy", Icon: Milk, bg: "#eef5fc", color: "#2563a8" },
  { name: "Bakery", Icon: Croissant, bg: "#fbf1e4", color: "#a1581f" },
  { name: "Pantry", Icon: ShoppingBasket, bg: "#f2effb", color: "#5e3ea6" }
];

const revealProps = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.5, ease: "easeOut" }
};

export default function Home({ add, cart, decrease, requestRemove }) {
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get("/products", { params: { limit: 8 } }),
      api.get("/products", { params: { discounted: "true", sort: "discount", limit: 4 } })
    ])
      .then(([featRes, offerRes]) => {
        if (!active) return;
        setProducts(featRes.data.products || []);
        setOffers(offerRes.data.products || []);
        setError("");
      })
      .catch(err => {
        if (active) setError(err.message || "Could not load products right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setHeroIndex(index => (index + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[heroIndex];

  return (
    <div className="home-wrap">
      <header className="hero slider-hero">
        <div className="hero-glow" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <motion.div
            className="hero-slide"
            key={heroIndex}
            initial={{ opacity: 0, x: 42 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -42 }}
            transition={{ duration: 0.48, ease: "easeOut" }}
          >
            <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
              <span className="hero-eyebrow"><Sparkles size={13} /> {slide.eyebrow}</span>
              <h1>{slide.title}</h1>
              <p>{slide.description}</p>
              <div className="hero-actions">
                <Link className="primary hero-primary-cta" to="/shop">Shop Now <ArrowRight size={16} /></Link>
                <a className="hero-secondary" href="#special-offers">View offers</a>
              </div>
              <div className="hero-stats-strip">
                <div><strong>100%</strong><span>Fresh Checked</span></div>
                <i />
                <div><strong>Free</strong><span>Over ৳1,000</span></div>
                <i />
                <div><strong>Stripe</strong><span>& COD Ready</span></div>
              </div>
            </motion.div>
            <motion.div className="hero-image" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.55 }}>
              <img src={slide.image} alt={slide.accent} />
              <div className="hero-image-scrim" />
              <div className="hero-image-note">
                <span className="hero-note-icon"><Star size={16} fill="#f59e0b" color="#f59e0b" /></span>
                <div>
                  <small>{slide.accent}</small>
                  <strong>{slide.meta}</strong>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <div className="hero-controls">
          <button onClick={() => setHeroIndex(index => (index - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)} aria-label="Previous slide"><ChevronLeft size={18} /></button>
          <span>0{heroIndex + 1} <b>/ 0{HERO_SLIDES.length}</b></span>
          <button onClick={() => setHeroIndex(index => (index + 1) % HERO_SLIDES.length)} aria-label="Next slide"><ChevronRight size={18} /></button>
        </div>
        <div className="hero-progress">
          {HERO_SLIDES.map((_, index) => (
            <button key={index} className={heroIndex === index ? "active" : ""} onClick={() => setHeroIndex(index)} aria-label={`Show slide ${index + 1}`}>
              <span />
            </button>
          ))}
        </div>
      </header>

      <motion.section className="categories-section" {...revealProps}>
        <div className="section-title">
          <div><small>Explore aisles</small><h2>Shop by Category</h2></div>
          <Link to="/shop" className="section-link">All aisles <ArrowRight size={16} /></Link>
        </div>
        <div className="category-grid">
          {CATEGORY_META.map(({ name, Icon, bg, color }) => (
            <Link key={name} to={`/shop?category=${encodeURIComponent(name)}`} className="category-tile">
              <span className="category-icon" style={{ background: bg, color }}><Icon size={22} strokeWidth={2.1} /></span>
              <strong>{name}</strong>
              <small>Browse →</small>
            </Link>
          ))}
        </div>
      </motion.section>

      <motion.section className="featured-section" {...revealProps}>
        <div className="section-title">
          <div><small>Freshly stocked</small><h2>Featured Products</h2></div>
          <Link to="/shop" className="section-link">Explore all <ArrowRight size={16} /></Link>
        </div>
        {error && <div className="alert">{error}</div>}
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : products.length ? (
          <div className="grid">
            {products.map(p => (
              <ProductCard key={p._id} product={p} cart={cart} add={add} decrease={decrease} requestRemove={requestRemove} />
            ))}
          </div>
        ) : (
          <div className="empty">No products are available yet. Please check back soon.</div>
        )}
      </motion.section>

      <motion.section id="special-offers" className="offers-section" {...revealProps}>
        <div className="offers-inner">
          <div className="section-title">
            <div><small>Limited-time savings</small><h2>Special Offers</h2></div>
            <Link to="/shop?discounted=true" className="section-link">See all deals <ArrowRight size={16} /></Link>
          </div>
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : offers.length ? (
            <div className="offers-grid">
              {offers.map(p => {
                const off = discountPercent(p);
                return (
                  <motion.article className="offer-card" key={p._id} whileHover={{ y: -5 }}>
                    <div className="offer-img-wrap">
                      <img src={p.image} alt={p.name} loading="lazy" />
                      <span className="offer-pill"><Tag size={13} /> Save {off}%</span>
                    </div>
                    <div className="offer-body">
                      <small>{p.category} · {p.unit}</small>
                      <h3>{p.name}</h3>
                      <div className="offer-pricing">
                        <strong>{money(p.discountedPrice)}</strong>
                        <del>{money(p.price)}</del>
                        <span>-{money(p.price - p.discountedPrice)}</span>
                      </div>
                      <Link className="primary offer-cta" to={`/products/${p._id}`}>Shop Now <ArrowRight size={15} /></Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="empty">No discounted products right now. Browse our full catalog in the shop!</div>
          )}
        </div>
      </motion.section>

      <motion.section className="ai-promo-section" {...revealProps}>
        <div className="ai-promo-card">
          <div className="ai-promo-copy">
            <span className="ai-promo-badge"><Sparkles size={14} /> Powered by Gemini AI</span>
            <h2>Not sure what to cook this week?</h2>
            <p>Ask our smart Grocery Assistant to build a weekly shopping list, suggest in-stock alternatives, or plan meal ingredients with exact quantities.</p>
          </div>
          <button className="ai-promo-btn" onClick={() => window.dispatchEvent(new Event("gb:open-assistant"))}>
            <Sparkles size={17} /> Try AI Grocery Assistant
          </button>
        </div>
      </motion.section>

      <motion.section className="benefits-wrap" {...revealProps}>
        <div className="benefits-panel">
          <div className="benefits-glow" aria-hidden="true" />
          <small className="benefits-eyebrow">Why GreenBasket</small>
          <h2>Why Choose GreenBasket?</h2>
          <div className="benefit-grid">
            {[
              [Leaf, "Fresh and Quality Products", "Carefully checked essentials sourced straight from trusted local partner stores."],
              [BadgePercent, "Affordable Prices", "Transparent pricing, regular discounts, and clear savings before checkout."],
              [Truck, "Fast Home Delivery", "Reliable doorstep delivery across the city with live order status updates."],
              [ShieldCheck, "Secure Payment System", "Pay safely online via Stripe or choose convenient Cash on Delivery."]
            ].map(([Icon, h, p]) => (
              <div key={h} className="benefit-card">
                <span className="benefit-icon"><Icon size={22} /></span>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section className="how-section" {...revealProps}>
        <div className="section-title centered">
          <div><small>Simple 4-step journey</small><h2>How GreenBasket Works</h2></div>
        </div>
        <div className="steps-grid">
          {[
            [Search, "01", "Browse & Search", "Filter groceries by category, price range, stock status, or active discounts."],
            [ShoppingBag, "02", "Build Your Cart", "Compare prices, pick units, and adjust quantities with live subtotals."],
            [CreditCard, "03", "Checkout Securely", "Enter your delivery address and pay safely via Stripe or Cash on Delivery."],
            [PackageCheck, "04", "Track to Your Door", "Follow live status updates from packing to doorstep delivery."]
          ].map(([Icon, num, title, desc]) => (
            <div className="step-card" key={num}>
              <div className="step-top">
                <span className="step-icon"><Icon size={20} /></span>
                <span className="step-num">{num}</span>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
