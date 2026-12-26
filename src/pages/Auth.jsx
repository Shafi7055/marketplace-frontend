import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Loader2, Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";
import api from "../api";
import { dashboardPathFor } from "../components/UI";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function Auth({ mode, onAuthSuccess }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", photoURL: "", role: "customer" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const googleBtnRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const intendedRoute = location.state?.from;

  const checks = {
    length: form.password.length >= 6,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password)
  };
  const passwordValid = checks.length && checks.upper && checks.lower;

  useEffect(() => {
    setError("");
  }, [mode]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.startsWith("replace-with")) return;
    let cancelled = false;

    const initGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async response => {
            try {
              const { data } = await api.post("/auth/google", {
                credential: response.credential,
                role: form.role
              });
              onAuthSuccess(data.token, data.user);
              toast.success(`Welcome, ${data.user.name}!`);
              navigate(intendedRoute || dashboardPathFor(data.user.role), { replace: true });
            } catch (err) {
              const msg = err.message || "Google sign-in failed";
              setError(msg);
              toast.error(msg);
            }
          }
        });
        googleBtnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          width: 360,
          text: mode === "register" ? "signup_with" : "signin_with"
        });
      } catch {
        // GIS script unavailable
      }
    };

    const timer = window.setTimeout(initGoogle, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mode, form.role, intendedRoute, navigate, onAuthSuccess]);

  const submit = async e => {
    e.preventDefault();
    setError("");

    if (mode === "register" && !passwordValid) {
      const msg = "Password must be at least 6 characters with uppercase and lowercase letters.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        await api.post("/auth/register", form);
        toast.success("Account created! Please log in.");
        navigate("/login", { state: { from: intendedRoute } });
        return;
      }
      const { data } = await api.post("/auth/login", { email: form.email, password: form.password });
      onAuthSuccess(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(intendedRoute || dashboardPathFor(data.user.role), { replace: true });
    } catch (err) {
      const msg = err.message || "Authentication failed. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async e => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email: forgotEmail });
      toast.success(data.message);
      setForgotOpen(false);
      setForgotEmail("");
    } catch (err) {
      toast.error(err.message || "Could not process request.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleGoogleFallback = () => {
    toast("Google Sign-In needs a valid VITE_GOOGLE_CLIENT_ID configured in your environment.", { icon: "ℹ️" });
  };

  return (
    <section className="auth">
      <form onSubmit={submit} className="auth-card">
        <div className="auth-head">
          <small>{mode === "login" ? "Welcome back" : "Join GreenBasket"}</small>
          <h1>{mode === "login" ? "Sign in to your account" : "Create your account"}</h1>
          {intendedRoute && mode === "login" && (
            <p className="auth-note">Please log in to view the selected product and add it to your cart.</p>
          )}
        </div>

        {error && <div className="alert">{error}</div>}

        {mode === "register" && (
          <label className="field">
            <span>Full name</span>
            <input required placeholder="e.g. Ayesha Rahman" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </label>
        )}

        <label className="field">
          <span>Email address</span>
          <input required type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </label>

        <label className="field">
          <span>Password</span>
          <div className="password-wrap">
            <input
              required
              type={showPass ? "text" : "password"}
              placeholder="Enter password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
            <button type="button" className="eye-btn" onClick={() => setShowPass(s => !s)} aria-label={showPass ? "Hide password" : "Show password"}>
              {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        {mode === "login" && (
          <div className="auth-inline-row">
            <button type="button" className="text-link-btn" onClick={() => { setForgotEmail(form.email); setForgotOpen(true); }}>
              Forgot Password?
            </button>
          </div>
        )}

        {mode === "register" && (
          <>
            <ul className="password-rules" aria-live="polite">
              <li className={checks.length ? "ok" : ""}>{checks.length ? <CheckCircle2 size={14} /> : <XCircle size={14} />} At least 6 characters</li>
              <li className={checks.upper ? "ok" : ""}>{checks.upper ? <CheckCircle2 size={14} /> : <XCircle size={14} />} One uppercase letter (A–Z)</li>
              <li className={checks.lower ? "ok" : ""}>{checks.lower ? <CheckCircle2 size={14} /> : <XCircle size={14} />} One lowercase letter (a–z)</li>
            </ul>
            <label className="field">
              <span>Photo URL <small>(optional)</small></span>
              <input placeholder="https://..." value={form.photoURL} onChange={e => setForm({ ...form, photoURL: e.target.value })} />
            </label>
            <label className="field">
              <span>Register as</span>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="customer">Normal User (Customer)</option>
                <option value="manager">Store Manager</option>
              </select>
            </label>
          </>
        )}

        <button type="submit" className="primary submit-btn" disabled={submitting || (mode === "register" && form.password.length > 0 && !passwordValid)}>
          {submitting && <Loader2 size={16} className="spin" />}
          {mode === "login" ? "Login" : "Register"}
        </button>

        <div className="auth-divider"><span>or continue with</span></div>

        <div className="google-slot">
          {GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.startsWith("replace-with") ? (
            <div ref={googleBtnRef} className="google-gsi-wrap" />
          ) : (
            <button type="button" className="google-btn" onClick={handleGoogleFallback}>
              <strong>G</strong> Continue with Google
            </button>
          )}
        </div>

        <p className="auth-switch">
          {mode === "login" ? (
            <>Don’t have an account? <Link to="/register">Register</Link></>
          ) : (
            <>Already have an account? <Link to="/login">Login</Link></>
          )}
        </p>
      </form>

      {forgotOpen && (
        <div className="cart-modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setForgotOpen(false); }}>
          <div className="cart-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="forgot-title">
            <h2 id="forgot-title">Reset your password</h2>
            <p>Enter your registered email address to request a password reset link.</p>
            <form onSubmit={handleForgot} className="modal-form">
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={forgotEmail}
                onChange={e => setForgotEmail(e.target.value)}
              />
              <div className="cart-confirm-actions">
                <button type="button" className="cart-cancel-button" onClick={() => setForgotOpen(false)}>Cancel</button>
                <button type="submit" className="primary" disabled={forgotLoading}>
                  {forgotLoading ? "Sending…" : "Send reset link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
