import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import { Loader2, Pencil, Trash2, Store as StoreIcon, Save, UserCheck } from "lucide-react";
import api from "../api";
import { ProductCard, money, formatDate, CATEGORIES } from "../components/UI";
import { DashboardSkeleton } from "../components/Skeletons";

const CHART_COLORS = ["#176b45", "#3fa472", "#f0a92e", "#2d7dd2", "#e05a47", "#6b7c74", "#8a5cf6"];
const ORDER_STATUSES = ["Pending", "Processing", "Confirm", "Ready for Delivery", "Out for Delivery", "Delivered", "Cancelled"];

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  image: "",
  category: "Vegetables",
  unit: "1 kg",
  price: "",
  discountedPrice: "",
  stock: ""
};

export default function Dashboard({ user, setUser, add, cart, decrease, requestRemove }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "overview";
  const [tab, setTab] = useState(initialTab);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [managers, setManagers] = useState([]);
  const [stores, setStores] = useState([]);
  const [adminStoreId, setAdminStoreId] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [txFilter, setTxFilter] = useState("");
  const [products, setProducts] = useState([]);
  const [store, setStore] = useState(null);
  const [catalog, setCatalog] = useState([]);

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    photoURL: user?.photoURL || "",
    storeName: "",
    storeAddress: ""
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileImageFile, setProfileImageFile] = useState(null);

  const admin = user?.role === "admin";
  const manager = user?.role === "manager";
  const customer = user?.role === "customer";

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const switchTab = next => {
    setTab(next);
    setSearchParams(next === "overview" ? {} : { tab: next }, { replace: true });
  };

  const loadStats = useCallback(() => {
    setStatsLoading(true);
    const endpoint = admin ? "/dashboard/admin" : manager ? "/dashboard/manager" : "/dashboard/customer";
    api.get(endpoint)
      .then(r => {
        setStats(r.data);
        if (manager && r.data.store) {
          setStore(r.data.store);
          setProfileForm(prev => ({
            ...prev,
            storeName: r.data.store.name || "",
            storeAddress: r.data.store.address || ""
          }));
        }
      })
      .catch(() => setStats(null))
      .finally(() => setStatsLoading(false));
  }, [admin, manager]);

  const loadOrders = useCallback(() => {
    setOrdersLoaded(false);
    api.get("/orders/mine")
      .then(r => { setOrders(r.data || []); setOrdersError(""); })
      .catch(err => setOrdersError(err.message || "Could not load orders."))
      .finally(() => setOrdersLoaded(true));
  }, []);

  const loadTransactions = useCallback(status => {
    if (!admin) return;
    api.get("/admin/transactions", { params: status ? { status } : {} })
      .then(r => setTransactions(r.data || []))
      .catch(() => setTransactions([]));
  }, [admin]);

  const loadManagerProducts = useCallback(() => {
    if (!manager) return;
    api.get("/products/manager/mine")
      .then(r => {
        if (Array.isArray(r.data)) {
          setProducts(r.data);
        } else {
          setProducts(r.data.products || []);
          if (r.data.store) {
            setStore(r.data.store);
            setProfileForm(prev => ({
              ...prev,
              storeName: r.data.store.name || "",
              storeAddress: r.data.store.address || ""
            }));
          }
        }
      })
      .catch(() => setProducts([]));
  }, [manager]);

  const loadAll = useCallback(() => {
    loadStats();
    loadOrders();
    if (admin) {
      api.get("/admin/managers").then(r => setManagers(r.data || [])).catch(() => setManagers([]));
      api.get("/admin/stores")
        .then(r => {
          const availableStores = r.data || [];
          setStores(availableStores);
          setAdminStoreId(current => current || availableStores[0]?._id || "");
        })
        .catch(() => setStores([]));
      loadTransactions(txFilter);
    }
    if (manager) loadManagerProducts();
    if (customer) {
      api.get("/products", { params: { page: 1, limit: 8 } })
        .then(r => setCatalog(r.data.products || []))
        .catch(() => setCatalog([]));
    }
  }, [loadStats, loadOrders, admin, manager, customer, loadTransactions, txFilter, loadManagerProducts]);

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    if (admin) loadTransactions(txFilter);
  }, [admin, txFilter, loadTransactions]);

  const toggleManager = async m => {
    try {
      await api.patch(`/admin/managers/${m._id}/status`, { active: !m.active });
      toast.success(`${m.name} ${m.active ? "deactivated" : "activated"}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not update manager status.");
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success(`Order updated to ${status}`);
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not update order status.");
    }
  };

  const cancelOrder = async id => {
    try {
      await api.patch(`/orders/${id}/cancel`);
      toast.success("Order cancelled.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not cancel order.");
    }
  };

  const startEditProduct = p => {
    setEditingId(p._id);
    setImageFile(null);
    if (admin && p.store?._id) setAdminStoreId(p.store._id);
    setProductForm({
      name: p.name || "",
      description: p.description || "",
      image: p.image || "",
      category: p.category || "Vegetables",
      unit: p.unit || "1 kg",
      price: String(p.price ?? ""),
      discountedPrice: p.discountedPrice ? String(p.discountedPrice) : "",
      stock: String(p.stock ?? "")
    });
    switchTab("add-product");
  };

  const resetProductForm = () => {
    setEditingId(null);
    setImageFile(null);
    setProductForm(EMPTY_PRODUCT);
  };

  const saveProduct = async e => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      let image = productForm.image.trim();
      if (imageFile) {
        const form = new FormData();
        form.append("image", imageFile);
        const uploaded = await api.post("/uploads/image", form, { headers: { "Content-Type": "multipart/form-data" } });
        image = uploaded.data.url;
      }
      if (!image) throw new Error("Please upload a product image or provide an image URL.");
      if (admin && !adminStoreId) throw new Error("Select a store before adding a product.");

      const payload = {
        ...productForm,
        image,
        ...(admin ? { store: adminStoreId } : {}),
        price: Number(productForm.price),
        discountedPrice: productForm.discountedPrice !== "" ? Number(productForm.discountedPrice) : null,
        stock: Number(productForm.stock)
      };

      if (editingId) {
        await api.patch(`/products/${editingId}`, payload);
        toast.success("Product updated successfully!");
      } else {
        await api.post("/products", payload);
        toast.success("Product added successfully!");
      }
      resetProductForm();
      loadAll();
      switchTab(admin ? "overview" : "products");
    } catch (err) {
      toast.error(err.message || "Could not save product.");
    } finally {
      setSavingProduct(false);
    }
  };

  const deleteProduct = async p => {
    try {
      await api.delete(`/products/${p._id}`);
      toast.success(`${p.name} deleted.`);
      loadAll();
    } catch (err) {
      toast.error(err.message || "Could not delete product.");
    }
  };

  const saveProfile = async e => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      let photoURL = profileForm.photoURL.trim();
      if (profileImageFile) {
        const form = new FormData();
        form.append("image", profileImageFile);
        const uploaded = await api.post("/uploads/image", form, { headers: { "Content-Type": "multipart/form-data" } });
        photoURL = uploaded.data.url;
      }

      const { data } = await api.patch("/auth/profile", { ...profileForm, photoURL });
      setUser(data.user);
      localStorage.setItem("gb_user", JSON.stringify(data.user));
      setProfileForm(current => ({ ...current, photoURL: data.user.photoURL || photoURL }));
      setProfileImageFile(null);
      toast.success("Profile updated successfully!");
      if (manager) loadStats();
    } catch (err) {
      toast.error(err.message || "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const statCards = () => {
    if (!stats) return [];
    if (admin) {
      return [
        ["Total Customers", stats.customers],
        ["Store Managers", stats.managers],
        ["Total Stores", stats.stores],
        ["Total Products", stats.products],
        ["Total Orders", stats.orders],
        ["Pending Orders", stats.pending],
        ["Delivered Orders", stats.delivered],
        ["Total Revenue", money(stats.revenue)]
      ];
    }
    if (manager) {
      return [
        ["Total Products", stats.totalProducts],
        ["Available Products", stats.available],
        ["Low Stock", stats.lowStock],
        ["Out of Stock", stats.outOfStock],
        ["Total Orders", stats.totalOrders],
        ["Pending Orders", stats.pending],
        ["Completed Orders", stats.completed],
        ["Total Sales", money(stats.sales)]
      ];
    }
    return [
      ["Total Orders", stats.totalOrders],
      ["Pending / Active", stats.pendingOrders],
      ["Completed Orders", stats.completedOrders],
      ["Cancelled Orders", stats.cancelledOrders],
      ["Total Spent (Paid)", money(stats.totalSpent)]
    ];
  };

  const tabs = admin
    ? [
        ["overview", "Overview"],
        ["add-product", "Add Product"],
        ["managers", "Manage Store Managers"],
        ["transactions", "Manage Transactions"],
        ["orders", "All Orders"],
        ["profile", "Admin Profile"]
      ]
    : manager
      ? [
          ["overview", "Overview"],
          ["products", "My Store"],
          ["add-product", editingId ? "Edit Product" : "Add Product"],
          ["orders", "Manage Orders"],
          ["profile", "Manager Profile"]
        ]
      : [
          ["overview", "Overview"],
          ["orders", "My Orders"],
          ["catalog", "Browse Shop"],
          ["profile", "Profile"]
        ];

  const ordersTable = (rows = orders) => {
    if (ordersError) {
      return <div className="alert">{ordersError} <button onClick={loadOrders}>Retry</button></div>;
    }
    if (!ordersLoaded) return <div className="empty">Loading orders…</div>;
    if (!rows.length) return <div className="empty">No orders have been placed yet.</div>;

    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order #</th>
              {manager || admin ? <th>Customer</th> : <th>Store</th>}
              <th>Date</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(o => (
              <tr key={o._id}>
                <td><strong>{o.orderNumber}</strong></td>
                {manager || admin ? (
                  <td>{o.customer?.name || "—"}</td>
                ) : (
                  <td>{o.store?.name || "—"}</td>
                )}
                <td>{formatDate(o.createdAt)}</td>
                <td>{money(o.total)}</td>
                <td>
                  <span className={`status-pill ${o.paymentStatus === "Paid" ? "paid" : "unpaid"}`}>
                    {o.paymentStatus}
                  </span>
                </td>
                <td>
                  <span className={`status-pill status-${o.status.toLowerCase().replace(/\s+/g, "-")}`}>
                    {o.status}
                  </span>
                </td>
                <td>
                  {customer && ["Pending", "Processing"].includes(o.status) && (
                    <button className="table-danger-btn" onClick={() => cancelOrder(o._id)}>Cancel</button>
                  )}
                  {(manager || admin) && (
                    <select
                      className="table-select"
                      value={o.status}
                      onChange={e => updateOrderStatus(o._id, e.target.value)}
                      aria-label={`Update status for ${o.orderNumber}`}
                    >
                      {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <section className="dashboard full-width-dashboard">
      <div className="dash-banner">
        <div>
          <small>{admin ? "Platform administration" : manager ? "Store operations" : "Customer portal"}</small>
          <h1>{admin ? "Admin Dashboard" : manager ? "Store Manager Dashboard" : "Customer Dashboard"}</h1>
          {manager && store && (
            <p className="store-banner-line"><StoreIcon size={15} /> {store.name} · {store.address}</p>
          )}
        </div>
        <div className="dash-user-chip">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.name} />
          ) : (
            <span>{(user?.name || "U")[0].toUpperCase()}</span>
          )}
          <div>
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </div>
        </div>
      </div>

      <div className="dashboard-tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? "active" : ""}
            onClick={() => switchTab(key)}
            key={key}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          {statsLoading ? (
            <DashboardSkeleton />
          ) : (
            <>
              <div className="stats">
                {statCards().map(([label, val]) => (
                  <div className="stat-card" key={label}>
                    <small>{label}</small>
                    <b>{val}</b>
                  </div>
                ))}
              </div>

              <div className="charts-grid">
                <div className="chart-card">
                  <h3>Orders by Status</h3>
                  {stats?.charts?.ordersByStatus?.length ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={stats.charts.ordersByStatus}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e6eee9" />
                        <XAxis dataKey="status" fontSize={12} />
                        <YAxis allowDecimals={false} fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#176b45" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="chart-empty">No order data to chart yet.</div>
                  )}
                </div>

                {admin && (
                  <div className="chart-card">
                    <h3>Revenue Trend (Paid Orders)</h3>
                    {stats?.charts?.revenueByDay?.length ? (
                      <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={stats.charts.revenueByDay}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e6eee9" />
                          <XAxis dataKey="date" fontSize={12} />
                          <YAxis fontSize={12} />
                          <Tooltip formatter={v => money(v)} />
                          <Area type="monotone" dataKey="revenue" stroke="#176b45" fill="#d9efe3" strokeWidth={2.5} />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="chart-empty">No paid revenue recorded yet.</div>
                    )}
                  </div>
                )}

                {manager && (
                  <div className="chart-card">
                    <h3>Inventory Health</h3>
                    {stats?.charts?.stockBreakdown?.some(x => x.count > 0) ? (
                      <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                          <Pie data={stats.charts.stockBreakdown} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={88} label>
                            {stats.charts.stockBreakdown.map((_, idx) => (
                              <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="chart-empty">Add products to view stock breakdown.</div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          <div className="section-title sub-title">
            <h2>Recent Orders</h2>
          </div>
          {ordersTable(orders.slice(0, 6))}

          {customer && (
            <>
              <div className="section-title customer-catalog-title">
                <div><small>Live marketplace</small><h2>Fresh Picks for You</h2></div>
                <button className="outline-btn" onClick={() => switchTab("catalog")}>View all products</button>
              </div>
              {catalog.length ? (
                <div className="grid">
                  {catalog.slice(0, 4).map(p => (
                    <ProductCard key={p._id} product={p} cart={cart} add={add} decrease={decrease} requestRemove={requestRemove} />
                  ))}
                </div>
              ) : (
                <div className="empty">No products available right now.</div>
              )}
            </>
          )}
        </>
      )}

      {tab === "orders" && (
        <>
          <h2>{admin ? "All Platform Orders" : manager ? "Incoming Store Orders" : "My Orders"}</h2>
          {ordersTable()}
        </>
      )}

      {tab === "managers" && admin && (
        <>
          <h2>Manage Store Managers</h2>
          {managers.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {managers.map(m => (
                    <tr key={m._id}>
                      <td><strong>{m.name}</strong></td>
                      <td>{m.email}</td>
                      <td>{formatDate(m.createdAt)}</td>
                      <td><span className={`status-pill ${m.active ? "paid" : "unpaid"}`}>{m.active ? "Active" : "Inactive"}</span></td>
                      <td>
                        <button className={m.active ? "table-danger-btn" : "table-primary-btn"} onClick={() => toggleManager(m)}>
                          <UserCheck size={14} /> {m.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">No store managers registered yet.</div>
          )}
        </>
      )}

      {tab === "transactions" && admin && (
        <>
          <div className="section-title sub-title">
            <h2>Payment Transactions</h2>
            <select className="table-select" value={txFilter} onChange={e => setTxFilter(e.target.value)} aria-label="Filter transactions by payment status">
              <option value="">All payment statuses</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
          {transactions.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Transaction ID</th><th>Order #</th><th>Customer</th><th>Amount</th><th>Paid At</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t._id}>
                      <td><code>{t.transactionId || "—"}</code></td>
                      <td><strong>{t.orderNumber}</strong></td>
                      <td>{t.customer?.name || "—"}</td>
                      <td>{money(t.total)}</td>
                      <td>{formatDate(t.paidAt || t.createdAt)}</td>
                      <td><span className={`status-pill ${t.paymentStatus === "Paid" ? "paid" : "unpaid"}`}>{t.paymentStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">No payment transactions match the selected filter.</div>
          )}
        </>
      )}

      {tab === "products" && manager && (
        <>
          <div className="section-title sub-title">
            <div>
              <h2>My Store Products</h2>
              {store && <small>{store.name}</small>}
            </div>
            <button className="primary" onClick={() => { resetProductForm(); switchTab("add-product"); }}>+ Add Product</button>
          </div>
          {products.length ? (
            <div className="grid manager-products">
              {products.map(p => (
                <article className="product-card" key={p._id}>
                  <div className="product-media">
                    <img src={p.image || "https://placehold.co/600x400/eaf4ed/176b45?text=Product"} alt={p.name} />
                    <div className="product-badges">
                      <span className={`badge ${p.stock > 0 ? (p.stock <= 10 ? "badge-low" : "badge-in") : "badge-out"}`}>
                        {p.stock > 0 ? `${p.stock} left` : "Out of stock"}
                      </span>
                    </div>
                  </div>
                  <div className="product-body">
                    <small className="product-meta">{p.category} · {p.unit}</small>
                    <h3>{p.name}</h3>
                    <div className="price">{money(p.discountedPrice || p.price)} {p.discountedPrice && <del>{money(p.price)}</del>}</div>
                    <div className="card-actions">
                      <button className="outline-btn" onClick={() => startEditProduct(p)}><Pencil size={14} /> Edit</button>
                      <button className="table-danger-btn" onClick={() => deleteProduct(p)}><Trash2 size={14} /> Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <p>You haven't added any products to your store yet.</p>
              <button className="primary" onClick={() => switchTab("add-product")}>Add your first product</button>
            </div>
          )}
        </>
      )}

      {tab === "add-product" && (manager || admin) && (
        <div className="form-panel">
          <div className="section-title sub-title">
            <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
            {editingId && <button className="outline-btn" onClick={resetProductForm}>Cancel edit</button>}
          </div>
          {admin && stores.length === 0 && <div className="alert">No stores are available. Create a store before adding products.</div>}
          <form className="product-form" onSubmit={saveProduct}>
            {admin ? (
              <label className="field">
                <span>Store</span>
                <select required value={adminStoreId} onChange={e => setAdminStoreId(e.target.value)}>
                  <option value="">Select a store</option>
                  {stores.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </label>
            ) : (
              <label className="field">
                <span>Store Name</span>
                <input value={store?.name || "Assigned store"} readOnly disabled />
              </label>
            )}
            <label className="field">
              <span>Category</span>
              <select value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Product Name</span>
              <input required placeholder="e.g. Organic Red Tomatoes" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
            </label>
            <label className="field">
              <span>Unit</span>
              <input required placeholder="e.g. 1 kg, 12 pcs, 500 ml" value={productForm.unit} onChange={e => setProductForm({ ...productForm, unit: e.target.value })} />
            </label>
            <label className="field">
              <span>Regular Price (৳)</span>
              <input required type="number" min="0" step="0.01" placeholder="120" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} />
            </label>
            <label className="field">
              <span>Discounted Price (৳, optional)</span>
              <input type="number" min="0" step="0.01" placeholder="95" value={productForm.discountedPrice} onChange={e => setProductForm({ ...productForm, discountedPrice: e.target.value })} />
            </label>
            <label className="field">
              <span>Available Stock Quantity</span>
              <input required type="number" min="0" placeholder="25" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} />
            </label>
            <label className="field">
              <span>Image URL (or upload below)</span>
              <input placeholder="https://..." value={productForm.image} onChange={e => setProductForm({ ...productForm, image: e.target.value })} />
            </label>
            <label className="field span-2">
              <span>Description</span>
              <textarea rows="3" placeholder="Short product details, freshness, origin…" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} />
            </label>
            <label className="image-upload-field span-2">
              <span>Upload Product Image (JPG, PNG, WebP via ImgBB)</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImageFile(e.target.files?.[0] || null)} />
              {imageFile && <small>Selected: {imageFile.name}</small>}
            </label>
            <button type="submit" className="primary submit-btn span-2" disabled={savingProduct || (admin && stores.length === 0)}>
              {savingProduct && <Loader2 size={16} className="spin" />}
              {editingId ? "Save Changes" : "Add Product"}
            </button>
          </form>
        </div>
      )}

      {tab === "catalog" && customer && (
        <>
          <h2>Available Marketplace Products</h2>
          {catalog.length ? (
            <div className="grid">
              {catalog.map(p => (
                <ProductCard key={p._id} product={p} cart={cart} add={add} decrease={decrease} requestRemove={requestRemove} />
              ))}
            </div>
          ) : (
            <div className="empty">No products available right now.</div>
          )}
        </>
      )}

      {tab === "profile" && (
        <div className="form-panel profile-panel">
          <h2>{admin ? "Admin Profile" : manager ? "Manager Profile" : "Profile Management"}</h2>
          <form className="product-form" onSubmit={saveProfile}>
            <div className="profile-preview span-2">
              {profileForm.photoURL ? (
                <img src={profileForm.photoURL} alt={profileForm.name} />
              ) : (
                <span>{(profileForm.name || user?.name || "U")[0].toUpperCase()}</span>
              )}
              <div>
                <strong>{user?.name}</strong>
                <small>{user?.email} · {user?.role}</small>
              </div>
            </div>
            <label className="field">
              <span>Full Name</span>
              <input required value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} />
            </label>
            <label className="field">
              <span>Email Address</span>
              <input value={user?.email || ""} readOnly disabled />
            </label>
            <label className="field span-2">
              <span>Photo URL</span>
              <input placeholder="https://..." value={profileForm.photoURL} onChange={e => setProfileForm({ ...profileForm, photoURL: e.target.value })} />
            </label>
            {manager && (
              <label className="image-upload-field span-2">
                <span>Upload Profile Image (JPG, PNG, WebP)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={e => setProfileImageFile(e.target.files?.[0] || null)}
                />
                {profileImageFile && <small>Selected: {profileImageFile.name}</small>}
              </label>
            )}
            {manager && (
              <>
                <label className="field">
                  <span>Store Name</span>
                  <input value={profileForm.storeName} onChange={e => setProfileForm({ ...profileForm, storeName: e.target.value })} />
                </label>
                <label className="field">
                  <span>Store Address</span>
                  <input value={profileForm.storeAddress} onChange={e => setProfileForm({ ...profileForm, storeAddress: e.target.value })} />
                </label>
              </>
            )}
            <button type="submit" className="primary submit-btn span-2" disabled={savingProfile}>
              {savingProfile ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              Update Profile
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
