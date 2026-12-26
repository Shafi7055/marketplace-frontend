import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Minus, Plus, Trash2, Loader2, CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Truck } from "lucide-react";
import api from "../api";
import { money, isMongoId } from "../components/UI";

function computeTotals(cart) {
  let subtotal = 0;
  let discount = 0;
  for (const item of cart) {
    const regular = Number(item.product.price || 0);
    const hasDiscount = item.product.discountedPrice > 0 && item.product.discountedPrice < regular;
    const unitPrice = hasDiscount ? Number(item.product.discountedPrice) : regular;
    subtotal += unitPrice * item.quantity;
    if (hasDiscount) discount += (regular - Number(item.product.discountedPrice)) * item.quantity;
  }
  const deliveryCharge = subtotal === 0 || subtotal >= 1000 ? 0 : 60;
  const total = subtotal + deliveryCharge;
  return { subtotal, discount, deliveryCharge, total };
}

export function Cart({ cart, setCart, requestRemove }) {
  const change = (id, delta) =>
    setCart(items => items.map(i => i.product._id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  const { subtotal, discount, deliveryCharge, total } = computeTotals(cart);

  return (
    <section className="cart-page">
      <div className="section-title">
        <div><small>Your basket</small><h1>My Cart</h1></div>
      </div>
      {cart.length ? (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.map(i => {
              const unitPrice = i.product.discountedPrice > 0 && i.product.discountedPrice < i.product.price
                ? i.product.discountedPrice
                : i.product.price;
              return (
                <div className="cart-row" key={i.product._id}>
                  <img src={i.product.image || "https://placehold.co/180x140/eaf4ed/176b45?text=Item"} alt={i.product.name} />
                  <div className="cart-item-info">
                    <h3>{i.product.name}</h3>
                    <small>{i.product.store?.name || "Fresh Valley Market"} · {i.product.unit}</small>
                    <div className="cart-unit-price">{money(unitPrice)} each</div>
                  </div>
                  <div className="qty">
                    <button aria-label={`Decrease ${i.product.name} quantity`} onClick={() => (i.quantity === 1 ? requestRemove(i.product) : change(i.product._id, -1))}>
                      <Minus size={14} />
                    </button>
                    <b>{i.quantity}</b>
                    <button aria-label={`Increase ${i.product.name} quantity`} onClick={() => change(i.product._id, 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                  <b className="cart-line-total">{money(unitPrice * i.quantity)}</b>
                  <button className="remove" aria-label={`Remove ${i.product.name} from cart`} onClick={() => requestRemove(i.product)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
          <aside className="summary">
            <h3>Cart Summary</h3>
            <p><span>Total items</span><b>{cart.reduce((s, i) => s + i.quantity, 0)}</b></p>
            <p><span>Subtotal</span><b>{money(subtotal)}</b></p>
            {discount > 0 && <p className="saving-row"><span>Discount saved</span><b>-{money(discount)}</b></p>}
            <p><span>Delivery charge</span><b>{deliveryCharge === 0 ? "Free" : money(deliveryCharge)}</b></p>
            {deliveryCharge > 0 && <div className="free-ship-note"><Truck size={14} /> Add {money(1000 - subtotal)} more for free delivery</div>}
            <hr />
            <p className="summary-total"><span>Payable total</span><b>{money(total)}</b></p>
            <Link className="primary full-btn" to="/checkout">Proceed to Checkout</Link>
          </aside>
        </div>
      ) : (
        <div className="empty">
          <h3>Your cart is empty</h3>
          <p>Explore fresh vegetables, fruits, dairy, and pantry essentials to fill your basket.</p>
          <Link className="primary" to="/shop">Browse products</Link>
        </div>
      )}
    </section>
  );
}

export function Checkout({ cart, setCart, user }) {
  const [address, setAddress] = useState({ name: user?.name || "", phone: "", address: "", city: "Dhaka", postalCode: "" });
  const [message, setMessage] = useState("");
  const [showShopLink, setShowShopLink] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" state={{ from: "/checkout" }} replace />;

  const { subtotal, discount, deliveryCharge, total } = computeTotals(cart);

  const submit = async e => {
    e.preventDefault();
    setMessage("");
    setShowShopLink(false);

    if (!cart.length) {
      setMessage("Your cart is empty.");
      return;
    }

    const unavailableItems = cart.filter(i => !isMongoId(i.product?._id) || !isMongoId(i.product?.store?._id));
    if (unavailableItems.length) {
      const unavailableIds = new Set(unavailableItems.map(i => i.product?._id || i.product?.id));
      setCart(items => items.filter(i => !unavailableIds.has(i.product?._id || i.product?.id)));
      const names = unavailableItems.map(i => i.product?.name || "An item").join(", ");
      setMessage(`${names} removed because it is no longer available. Add current products from the shop to continue.`);
      setShowShopLink(true);
      return;
    }

    const store = cart[0].product.store?._id;
    if (cart.some(i => String(i.product.store._id) !== String(store))) {
      setMessage("Please place separate orders for products from different stores.");
      return;
    }

    const items = cart.map(i => ({ product: i.product._id, quantity: i.quantity }));

    setSubmitting(true);
    try {
      const { data: order } = await api.post("/orders", { store, items, address, paymentMethod });
      if (paymentMethod === "stripe") {
        try {
          const { data } = await api.post("/payments/checkout-session", { orderId: order._id });
          if (typeof data?.url !== "string" || !data.url) {
            throw new Error("Stripe did not return a checkout URL. Please try again or contact support.");
          }
          window.location.assign(data.url);
          return;
        } catch (stripeErr) {
          toast.error(stripeErr.message || "Stripe checkout is not configured. Order saved as Unpaid.");
          setCart([]);
          localStorage.removeItem("gb_cart");
          navigate(`/payment/fail?order_id=${order._id}`);
          return;
        }
      }
      setCart([]);
      localStorage.removeItem("gb_cart");
      toast.success(`Order ${order.orderNumber} placed successfully!`);
      navigate("/customer");
    } catch (err) {
      const msg = err.message || "Could not place order.";
      setMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="checkout-page">
      <div className="section-title">
        <div><small>Secure checkout</small><h1>Delivery & Payment</h1></div>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>1. Delivery Address</h2>
          {message && (
            <div className="alert">
              {message} {showShopLink && <Link className="checkout-shop-link" to="/shop">Browse products</Link>}
            </div>
          )}
          <div className="form-grid-2">
            <label className="field"><span>Full name</span><input required placeholder="Full name" value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} /></label>
            <label className="field"><span>Phone number</span><input required placeholder="017XXXXXXXX" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} /></label>
          </div>
          <label className="field"><span>Street address</span><input required placeholder="House, road, area" value={address.address} onChange={e => setAddress({ ...address, address: e.target.value })} /></label>
          <div className="form-grid-2">
            <label className="field"><span>City</span><input required placeholder="Dhaka" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} /></label>
            <label className="field"><span>Postal code</span><input placeholder="1212" value={address.postalCode} onChange={e => setAddress({ ...address, postalCode: e.target.value })} /></label>
          </div>

          <h2>2. Payment Method</h2>
          <div className="payment-methods">
            <label className={`payment-choice ${paymentMethod === "cod" ? "selected" : ""}`}>
              <input type="radio" name="paymentMethod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
              <div>
                <strong>Cash on Delivery</strong>
                <small>Pay when your groceries arrive at your doorstep.</small>
              </div>
            </label>
            <label className={`payment-choice ${paymentMethod === "stripe" ? "selected" : ""}`}>
              <input type="radio" name="paymentMethod" checked={paymentMethod === "stripe"} onChange={() => setPaymentMethod("stripe")} />
              <div>
                <strong>Pay Online with Stripe</strong>
                <small>Encrypted card payment via Stripe Checkout.</small>
              </div>
            </label>
          </div>

          <button type="submit" className="primary submit-btn" disabled={submitting || !cart.length}>
            {submitting && <Loader2 size={16} className="spin" />}
            {paymentMethod === "stripe" ? `Continue to Stripe (${money(total)})` : `Place Order (${money(total)})`}
          </button>
        </form>

        <aside className="summary checkout-summary">
          <h3>Order Breakdown</h3>
          <div className="mini-items">
            {cart.map(i => (
              <div className="mini-item" key={i.product._id}>
                <span>{i.product.name} × {i.quantity}</span>
                <b>{money((i.product.discountedPrice || i.product.price) * i.quantity)}</b>
              </div>
            ))}
          </div>
          <hr />
          <p><span>Subtotal</span><b>{money(subtotal)}</b></p>
          {discount > 0 && <p className="saving-row"><span>Discount savings</span><b>-{money(discount)}</b></p>}
          <p><span>Delivery charge</span><b>{deliveryCharge === 0 ? "Free" : money(deliveryCharge)}</b></p>
          <hr />
          <p className="summary-total"><span>Final payable</span><b>{money(total)}</b></p>
          <div className="secure-badge"><ShieldCheck size={16} /> Amounts are verified on the server</div>
        </aside>
      </div>
    </section>
  );
}

export function PaymentResult({ status, setCart }) {
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(status === "success" && Boolean(searchParams.get("session_id")));
  const [orderInfo, setOrderInfo] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const orderId = searchParams.get("order_id");

    if (status === "success") {
      setCart([]);
      localStorage.removeItem("gb_cart");
      if (sessionId) {
        api.get("/payments/verify-session", { params: { session_id: sessionId } })
          .then(r => setOrderInfo(r.data.order))
          .catch(() => {})
          .finally(() => setVerifying(false));
      } else {
        setVerifying(false);
      }
    } else if (orderId && (status === "fail" || status === "cancel")) {
      api.post(`/orders/${orderId}/payment/${status}`).catch(() => {});
    }
  }, [status, searchParams, setCart]);

  const config = {
    success: {
      icon: <CheckCircle2 size={46} className="text-green" />,
      title: "Payment Successful",
      desc: verifying
        ? "Verifying your Stripe payment…"
        : orderInfo
          ? `Order ${orderInfo.orderNumber} is confirmed as Paid.`
          : "Your payment is received and your order is being processed.",
      cta: <Link className="primary" to="/customer">View My Orders</Link>
    },
    fail: {
      icon: <XCircle size={46} className="text-red" />,
      title: "Payment Failed",
      desc: "We could not complete your payment. Your order remains Unpaid in your dashboard.",
      cta: <Link className="primary" to="/customer">View My Orders</Link>
    },
    cancel: {
      icon: <AlertTriangle size={46} className="text-amber" />,
      title: "Payment Cancelled",
      desc: "No charge was completed. You can return to checkout or try again anytime.",
      cta: <Link className="primary" to="/checkout">Return to Checkout</Link>
    }
  }[status];

  return (
    <section className="error-page">
      <div className="error-card">
        <div className="result-icon">{config.icon}</div>
        <h1>{config.title}</h1>
        <p>{config.desc}</p>
        <div className="error-actions">
          {config.cta}
          <Link className="outline-btn" to="/shop">Continue Shopping</Link>
        </div>
      </div>
    </section>
  );
}
