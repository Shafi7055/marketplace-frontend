import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Leaf, ShoppingCart, Menu, Minus, Plus, Bot, Send,
  User, LayoutDashboard, LogOut, ChevronDown, X, Sparkles, Loader2,
  MapPin, Mail, Phone, Truck, ShoppingBag
} from "lucide-react";
import api from "../api";

export const money = value => `৳${Number(value || 0).toLocaleString()}`;
export const isMongoId = value => /^[a-f\d]{24}$/i.test(String(value || ""));
export const formatDate = value => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const CATEGORIES = ["Eggs", "Rice", "Vegetables", "Fruits", "Dairy", "Bakery", "Pantry"];

export function discountPercent(product) {
  if (!product?.discountedPrice || product.discountedPrice >= product.price) return 0;
  return Math.round(((product.price - product.discountedPrice) / product.price) * 100);
}

export function dashboardPathFor(role) {
  if (role === "admin") return "/admin";
  if (role === "manager") return "/manager";
  return "/customer";
}

function XLogo() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Navbar({ user, cartCount, onLogout }) {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const updateNavbar = () => setScrolled(window.scrollY > 24);
    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });
    return () => window.removeEventListener("scroll", updateNavbar);
  }, []);

  useEffect(() => {
    const handleClickOutside = event => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    setOpen(false);
    onLogout();
    navigate("/login");
  };

  const isActive = path => location.pathname === path;

  return (
    <>
      <div className="announcement-bar">
        <span><Truck size={13} /> Free doorstep delivery on orders over <strong>৳1,000</strong></span>
        <span className="ann-sep">•</span>
        <span>Freshly picked daily from trusted local markets</span>
      </div>
      <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
        <Link className="brand" to="/">
          <span className="brand-mark"><Leaf size={18} strokeWidth={2.4} /></span>
          <span className="brand-text">Green<span>Basket</span></span>
        </Link>

        <button className="menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation menu">
          {open ? <X /> : <Menu />}
        </button>

        <div className={`navlinks ${open ? "open" : ""}`}>
          <Link className={isActive("/") ? "nav-active" : ""} to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link className={isActive("/shop") ? "nav-active" : ""} to="/shop" onClick={() => setOpen(false)}>Shop</Link>
          {user ? (
            <>
              <Link className={isActive(dashboardPathFor(user.role)) ? "nav-active" : ""} to={dashboardPathFor(user.role)} onClick={() => setOpen(false)}>Dashboard</Link>
              <div className="profile-dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className="profile-trigger"
                  onClick={() => setMenuOpen(prev => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.name} className="nav-avatar" />
                  ) : (
                    <span className="nav-avatar-fallback">{(user.name || "U")[0].toUpperCase()}</span>
                  )}
                  <span className="profile-name">{user.name?.split(" ")[0] || "Account"}</span>
                  <ChevronDown size={15} />
                </button>
                {menuOpen && (
                  <div className="profile-menu" role="menu">
                    <div className="profile-menu-head">
                      <strong>{user.name}</strong>
                      <small>{user.role} · {user.email}</small>
                    </div>
                    <Link role="menuitem" to={dashboardPathFor(user.role)} onClick={() => { setMenuOpen(false); setOpen(false); }}>
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                    <Link role="menuitem" to={`${dashboardPathFor(user.role)}?tab=profile`} onClick={() => { setMenuOpen(false); setOpen(false); }}>
                      <User size={16} /> Profile settings
                    </Link>
                    <button role="menuitem" className="danger-item" onClick={handleLogout}>
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link className={isActive("/login") ? "nav-active" : ""} to="/login" onClick={() => setOpen(false)}>Login</Link>
              <Link className="nav-register" to="/register" onClick={() => setOpen(false)}>Register</Link>
            </>
          )}
          <Link className="cart-link" to="/cart" aria-label={`Cart with ${cartCount} items`} onClick={() => setOpen(false)}>
            <ShoppingCart size={18} />
            <span className="cart-label">Cart</span>
            <b className="cart-badge">{cartCount}</b>
          </Link>
        </div>
      </nav>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="brand footer-brand">
              <span className="brand-mark brand-mark-light"><Leaf size={18} strokeWidth={2.4} /></span>
              <span className="brand-text">Green<span>Basket</span></span>
            </div>
            <p>Farm-fresh groceries and everyday essentials from trusted local markets, thoughtfully packed and delivered fast to your door.</p>
            <div className="footer-socials" aria-label="Social media">
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X (formerly Twitter)"><XLogo /></a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">f</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">in</a>
            </div>
          </div>
          <div>
            <h4>Marketplace</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">All Groceries</Link></li>
              <li><Link to="/shop?discounted=true">Special Offers</Link></li>
              <li><Link to="/cart">My Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
              <li><Link to="/customer">Customer Dashboard</Link></li>
              <li><Link to="/manager">Store Manager Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul className="footer-contact">
              <li><MapPin size={15} /> Gulshan-2, Dhaka, Bangladesh</li>
              <li><Phone size={15} /> +880 1700-000000</li>
              <li><Mail size={15} /> support@greenbasket.app</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} GreenBasket. All rights reserved.</small>
          <div className="footer-trust-pills">
            <span>Freshness Guaranteed</span>
            <span>Secure Checkout</span>
            <span>Express Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function ProductCard({ product, cart, add, decrease, requestRemove }) {
  const id = product._id;
  const inStock = Number(product.stock) > 0;
  const canPurchase = isMongoId(id) && isMongoId(product.store?._id) && inStock;
  const quantity = cart.find(item => (item.product._id || item.product.id) === id)?.quantity || 0;
  const off = discountPercent(product);
  const effectivePrice = off > 0 ? product.discountedPrice : product.price;
  const imgSrc = product.image || "https://placehold.co/600x400/eaf4ed/0f5c3a?text=GreenBasket";

  return (
    <motion.article
      className="product-card"
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <div className="product-media">
        <Link to={`/products/${id}`}>
          <img src={imgSrc} alt={product.name} loading="lazy" />
        </Link>
        <div className="product-badges">
          {off > 0 ? <span className="badge badge-discount">-{off}%</span> : <span />}
          <span className={`badge ${inStock ? (product.stock <= 10 ? "badge-low" : "badge-in") : "badge-out"}`}>
            {inStock ? (product.stock <= 10 ? `${product.stock} left` : "In stock") : "Sold out"}
          </span>
        </div>
      </div>
      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-meta">{product.category}</span>
          <span className="product-unit-pill">{product.unit}</span>
        </div>
        <h3 className="product-name">
          <Link to={`/products/${id}`}>{product.name}</Link>
        </h3>
        <p className="store">{product.store?.name || "Fresh Valley Market"}</p>
        <div className="price-row">
          <div className="price">
            {money(effectivePrice)}
            {off > 0 && <del>{money(product.price)}</del>}
          </div>
          {off > 0 && <span className="inline-save">Save {money(product.price - product.discountedPrice)}</span>}
        </div>
        <div className="card-actions">
          <Link className="outline" to={`/products/${id}`}>Details</Link>
          {quantity > 0 ? (
            <div className="product-quantity-control" aria-label={`${product.name} quantity controls`}>
              <button
                aria-label={`Remove one ${product.name}`}
                onClick={() => (quantity === 1 ? requestRemove(product) : decrease(product))}
              >
                <Minus size={14} />
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                disabled={!canPurchase || quantity >= product.stock}
                aria-label={`Add one ${product.name}`}
                onClick={() => add(product)}
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              className="card-add-btn"
              disabled={!canPurchase}
              onClick={() => add(product)}
            >
              <ShoppingBag size={14} />
              {inStock ? "Add" : "Unavailable"}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function RemoveItemDialog({ product, onCancel, onConfirm }) {
  useEffect(() => {
    const closeOnEscape = event => { if (event.key === "Escape") onCancel(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onCancel]);

  return (
    <div className="cart-modal-backdrop" onClick={event => { if (event.target === event.currentTarget) onCancel(); }}>
      <div className="cart-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="remove-item-title" aria-describedby="remove-item-description">
        <h2 id="remove-item-title">Remove item?</h2>
        <p id="remove-item-description">Remove <strong>{product.name}</strong> from your cart?</p>
        <div className="cart-confirm-actions">
          <button className="cart-cancel-button" autoFocus onClick={onCancel}>Keep item</button>
          <button className="cart-delete-button" onClick={onConfirm}>Remove item</button>
        </div>
      </div>
    </div>
  );
}

const QUICK_PROMPTS = [
  "Weekly grocery list",
  "Best discounts right now",
  "Alternative for out-of-stock honey",
  "Healthy breakfast ingredients"
];

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! I'm your GreenBasket AI Grocery Assistant. Ask me for weekly lists, meal ingredients, unit advice, or in-stock alternatives." }
  ]);
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    const openListener = () => setOpen(true);
    window.addEventListener("gb:open-assistant", openListener);
    return () => window.removeEventListener("gb:open-assistant", openListener);
  }, []);

  const ask = async text => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages(m => [...m, { from: "user", text: trimmed }]);
    setMessage("");
    setLoading(true);
    try {
      const { data } = await api.post("/ai/chat", { message: trimmed });
      setMessages(m => [...m, { from: "bot", text: data.reply }]);
    } catch (error) {
      setMessages(m => [...m, { from: "bot", text: error.message || "The AI assistant is temporarily unavailable. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button className="assistant-toggle" onClick={() => setOpen(o => !o)} aria-label="Open AI grocery assistant">
        <span className="assistant-dot" />
        <Bot size={19} /> <span>Ask AI</span>
      </button>
      {open && (
        <div className="assistant" role="dialog" aria-label="AI Grocery Shopping Assistant">
          <div className="assistant-head">
            <div className="assistant-title"><Sparkles size={16} /> <b>GreenBasket AI</b></div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18} /></button>
          </div>
          <div className="messages" ref={listRef}>
            {messages.map((m, i) => (
              <p className={m.from} key={i}>{m.text}</p>
            ))}
            {loading && (
              <p className="bot typing"><Loader2 size={14} className="spin" /> Thinking…</p>
            )}
          </div>
          <div className="assistant-chips">
            {QUICK_PROMPTS.map(prompt => (
              <button key={prompt} type="button" onClick={() => ask(prompt)} disabled={loading}>{prompt}</button>
            ))}
          </div>
          <form onSubmit={e => { e.preventDefault(); ask(message); }}>
            <input
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Ask about groceries, meals, units…"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !message.trim()} aria-label="Send message">
              <Send size={17} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
