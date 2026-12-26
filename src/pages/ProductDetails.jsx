import React, { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ShoppingCart, Store, PackageCheck, ArrowLeft, Minus, Plus, MapPin } from "lucide-react";
import api from "../api";
import { money, discountPercent } from "../components/UI";

export default function ProductDetails({ add, user }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError("");
    api.get(`/products/${id}`)
      .then(r => { if (active) setProduct(r.data); })
      .catch(err => { if (active) setError(err.message || "Product not found."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, user]);

  if (!user) {
    return <Navigate to="/login" state={{ from: `/products/${id}` }} replace />;
  }

  if (loading) {
    return (
      <section className="detail">
        <div className="skeleton detail-skeleton-img" />
        <div className="detail-skeleton-body">
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line medium" />
          <div className="skeleton skeleton-btn" />
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="empty">
        <h2>Product unavailable</h2>
        <p>{error || "We could not find this product."}</p>
        <Link className="primary" to="/shop">Back to Shop</Link>
      </section>
    );
  }

  const off = discountPercent(product);
  const effectivePrice = off > 0 ? product.discountedPrice : product.price;
  const inStock = Number(product.stock) > 0;

  return (
    <section className="detail-wrap">
      <Link to="/shop" className="back-link"><ArrowLeft size={16} /> Back to Shop</Link>
      <div className="detail">
        <div className="detail-media">
          <img src={product.image || "https://placehold.co/600x400/eaf4ed/176b45?text=GreenBasket"} alt={product.name} />
          {off > 0 && <span className="detail-discount">-{off}% OFF</span>}
        </div>
        <div className="detail-info">
          <small>{product.category}</small>
          <h1>{product.name}</h1>
          <p className="detail-desc">{product.description || "Freshly stocked quality grocery item."}</p>

          <div className="detail-pricing">
            <h2>{money(effectivePrice)}</h2>
            {off > 0 && (
              <>
                <del>{money(product.price)}</del>
                <span className="saving-pill">Save {money(product.price - product.discountedPrice)}</span>
              </>
            )}
          </div>

          <div className="detail-meta-grid">
            <div><span>Unit</span><strong>{product.unit}</strong></div>
            <div>
              <span>Availability</span>
              <strong className={inStock ? "text-green" : "text-red"}>
                <PackageCheck size={15} /> {inStock ? `${product.stock} in stock` : "Out of stock"}
              </strong>
            </div>
            <div>
              <span>Store</span>
              <strong><Store size={15} /> {product.store?.name || "Fresh Valley Market"}</strong>
            </div>
            {product.store?.address && (
              <div>
                <span>Location</span>
                <strong><MapPin size={15} /> {product.store.address}</strong>
              </div>
            )}
          </div>

          <div className="detail-actions">
            <div className="detail-qty">
              <button type="button" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={16} /></button>
              <span>{qty}</span>
              <button type="button" disabled={!inStock || qty >= product.stock} onClick={() => setQty(q => Math.min(product.stock, q + 1))} aria-label="Increase quantity"><Plus size={16} /></button>
            </div>
            <button
              className="primary detail-add"
              disabled={!inStock}
              onClick={() => add(product, qty)}
            >
              <ShoppingCart size={18} /> {inStock ? "Add to Cart" : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
