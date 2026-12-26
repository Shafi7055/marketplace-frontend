import React, { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import api from "./api";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { InitialLoader } from "./components/Skeletons";
import { Assistant, Footer, Navbar, RemoveItemDialog, isMongoId } from "./components/UI";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Auth from "./pages/Auth";
import { Cart, Checkout, PaymentResult } from "./pages/CartCheckout";
import Dashboard from "./pages/Dashboard";

const storedUser = () => {
  try { return JSON.parse(localStorage.getItem("gb_user")); } catch { return null; }
};

function Protected({ user, authChecked, roles, children }) {
  if (!authChecked) return <InitialLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(storedUser);
  const [authChecked, setAuthChecked] = useState(false);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("gb_cart")) || []; } catch { return []; }
  });
  const [itemToRemove, setItemToRemove] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("gb_token");
    if (!token) {
      setAuthChecked(true);
      return;
    }
    api.get("/auth/me")
      .then(r => {
        setUser(r.data.user);
        localStorage.setItem("gb_user", JSON.stringify(r.data.user));
      })
      .catch(err => {
        if (err?.message === "Invalid or expired token" || err?.message === "Invalid account") {
          localStorage.removeItem("gb_token");
          localStorage.removeItem("gb_user");
          setUser(null);
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    localStorage.setItem("gb_cart", JSON.stringify(cart));
  }, [cart]);

  const onAuthSuccess = (token, nextUser) => {
    localStorage.setItem("gb_token", token);
    localStorage.setItem("gb_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const onLogout = () => {
    localStorage.removeItem("gb_token");
    localStorage.removeItem("gb_user");
    setUser(null);
    toast.success("Logged out successfully");
  };

  const requestRemove = product => setItemToRemove(product);
  const confirmRemove = () => {
    if (!itemToRemove) return;
    const productId = itemToRemove._id || itemToRemove.id;
    setCart(items => items.filter(item => (item.product._id || item.product.id) !== productId));
    toast.success(`${itemToRemove.name} removed from cart`);
    setItemToRemove(null);
  };

  const decrease = product => {
    const productId = product._id || product.id;
    setCart(items => items.map(item =>
      (item.product._id || item.product.id) === productId
        ? { ...item, quantity: item.quantity - 1 }
        : item
    ));
  };

  const add = (product, qty = 1) => {
    if (!product) return;
    const productId = product._id || product.id;
    if (!isMongoId(productId) || !isMongoId(product.store?._id)) {
      toast.error("This product is currently unavailable.");
      return;
    }
    if (Number(product.stock) <= 0) {
      toast.error(`${product.name} is out of stock.`);
      return;
    }
    setCart(items => {
      const found = items.find(i => (i.product._id || i.product.id) === productId);
      const nextQty = Math.min(product.stock, (found?.quantity || 0) + qty);
      return found
        ? items.map(i => (i.product._id || i.product.id) === productId ? { ...i, quantity: nextQty } : i)
        : [...items, { product: { ...product, _id: productId }, quantity: Math.min(product.stock, qty) }];
    });
    toast.success(`${product.name} added to cart`);
  };

  const count = cart.reduce((sum, i) => sum + i.quantity, 0);

  if (!authChecked) {
    return <InitialLoader />;
  }

  return (
    <ErrorBoundary>
      <Toaster position="top-right" toastOptions={{ duration: 2800 }} />
      <Navbar user={user} cartCount={count} onLogout={onLogout} />
      <main>
        <Routes>
          <Route path="/" element={<Home add={add} cart={cart} decrease={decrease} requestRemove={requestRemove} />} />
          <Route path="/shop" element={<Shop add={add} cart={cart} decrease={decrease} requestRemove={requestRemove} />} />
          <Route path="/products/:id" element={<ProductDetails add={add} user={user} />} />
          <Route path="/login" element={<Auth mode="login" onAuthSuccess={onAuthSuccess} />} />
          <Route path="/register" element={<Auth mode="register" onAuthSuccess={onAuthSuccess} />} />
          <Route path="/cart" element={<Cart cart={cart} setCart={setCart} requestRemove={requestRemove} />} />
          <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} user={user} />} />
          <Route path="/payment/success" element={<PaymentResult status="success" setCart={setCart} />} />
          <Route path="/payment/fail" element={<PaymentResult status="fail" setCart={setCart} />} />
          <Route path="/payment/cancel" element={<PaymentResult status="cancel" setCart={setCart} />} />
          <Route path="/admin" element={<Protected user={user} authChecked={authChecked} roles={["admin"]}><Dashboard user={user} setUser={setUser} add={add} cart={cart} decrease={decrease} requestRemove={requestRemove} /></Protected>} />
          <Route path="/manager" element={<Protected user={user} authChecked={authChecked} roles={["manager"]}><Dashboard user={user} setUser={setUser} add={add} cart={cart} decrease={decrease} requestRemove={requestRemove} /></Protected>} />
          <Route path="/customer" element={<Protected user={user} authChecked={authChecked} roles={["customer"]}><Dashboard user={user} setUser={setUser} add={add} cart={cart} decrease={decrease} requestRemove={requestRemove} /></Protected>} />
          <Route path="*" element={
            <section className="error-page">
              <div className="error-card">
                <small>404 Error</small>
                <h1>Page not found</h1>
                <p>The page you are looking for doesn't exist or may have been moved.</p>
                <div className="error-actions">
                  <Link className="primary" to="/">Go to Homepage</Link>
                  <Link className="outline-btn" to="/shop">Browse Shop</Link>
                </div>
              </div>
            </section>
          } />
        </Routes>
      </main>
      <Assistant />
      <Footer />
      {itemToRemove && <RemoveItemDialog product={itemToRemove} onCancel={() => setItemToRemove(null)} onConfirm={confirmRemove} />}
    </ErrorBoundary>
  );
}
