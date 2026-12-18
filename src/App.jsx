import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf, ShoppingCart, Menu, Search, Minus, Plus, Trash2, Bot, Send } from "lucide-react";
import api from "./api";

const money = value => `৳${Number(value || 0).toLocaleString()}`;
const storedUser = () => { try { return JSON.parse(localStorage.getItem("gb_user")); } catch { return null; } };

function Navbar({ user, cartCount }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const logout = () => { localStorage.removeItem("gb_token"); localStorage.removeItem("gb_user"); navigate("/login"); window.location.reload(); };
  return <nav className="navbar">
    <Link className="brand" to="/"><Leaf /> GreenBasket</Link>
    <button className="menu" onClick={() => setOpen(!open)} aria-label="Menu"><Menu /></button>
    <div className={`navlinks ${open ? "open" : ""}`}>
      <Link to="/">Home</Link><Link to="/shop">Shop</Link>
      {user ? <><Link to={user.role === "admin" ? "/admin" : user.role === "manager" ? "/manager" : "/customer"}>Dashboard</Link><button className="link" onClick={logout}>Logout</button></> : <><Link to="/login">Login</Link><Link className="nav-register" to="/register">Register</Link></>}
      <Link className="cart-link" to="/cart"><ShoppingCart /><span>{cartCount}</span></Link>
    </div>
  </nav>;
}

function Footer() {
  return <footer><div className="brand"><Leaf /> GreenBasket</div><p>Fresh groceries, thoughtfully delivered.</p><small>© {new Date().getFullYear()} GreenBasket</small></footer>;
}

function ProductCard({ product, add }) {
  const id = product._id;
  const price = product.discountedPrice || product.price;
  return <motion.article className="product-card" whileHover={{ y: -6 }}>
    <Link to={`/products/${id}`}><img src={product.image || "https://placehold.co/600x400/eaf4ed/176b45?text=GreenBasket"} alt={product.name} /></Link>
    <div className="product-body"><small>{product.category} · {product.unit}</small><h3>{product.name}</h3><p className="store">{product.store?.name || "GreenBasket store"}</p>
      <div className="price">{money(price)} {product.discountedPrice && <del>{money(product.price)}</del>}</div>
      <div className="card-actions"><Link className="outline" to={`/products/${id}`}>View details</Link><button onClick={() => add(product)}>Add <ShoppingCart size={16}/></button></div>
    </div>
  </motion.article>;
}

function Home({ add }) {
  const [products, setProducts] = useState([]);
  useEffect(() => { api.get("/products?limit=8").then(r => setProducts(r.data.products)).catch(() => setProducts([])); }, []);
  return <>
    <header className="hero"><motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }}>
      <span className="eyebrow">Freshness delivered</span><h1>Groceries that make every day better.</h1><p>Shop quality produce and everyday essentials from trusted local stores.</p><Link className="primary" to="/shop">Shop now</Link>
    </motion.div><div className="hero-art"><Leaf /><span>100% fresh picks</span></div></header>
    <section><div className="section-title"><div><small>Marketplace</small><h2>Featured groceries</h2></div><Link to="/shop">Explore all →</Link></div>
      {products.length ? <div className="grid">{products.map(p => <ProductCard key={p._id} product={p} add={add}/>)}</div> : <div className="empty">No featured products yet.</div>}
    </section>
    <section className="benefits"><h2>Why choose GreenBasket?</h2><div className="benefit-grid">{[["Fresh quality","Carefully selected, fresh essentials."],["Great value","Fair prices and frequent offers."],["Fast delivery","Convenient delivery to your door."],["Secure checkout","Safe, reliable order processing."]].map(([h,p]) => <div key={h}><Leaf/><h3>{h}</h3><p>{p}</p></div>)}</div></section>
  </>;
}

function Shop({ add }) {
  const [data, setData] = useState({ products: [], pages: 1 });
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("");
  const [page,setPage]=useState(1);
  useEffect(() => { api.get("/products", { params: { search, category, page, limit: 12 } }).then(r => setData(r.data)).catch(() => setData({products:[],pages:1})); }, [search,category,page]);
  return <section><div className="section-title"><div><small>All groceries</small><h1>Shop fresh</h1></div></div>
    <div className="filters"><label><Search/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search groceries"/></label><select value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}><option value="">All categories</option>{["Eggs","Rice","Vegetables","Fruits","Dairy","Bakery"].map(c=><option key={c}>{c}</option>)}</select></div>
    {data.products.length ? <><div className="grid">{data.products.map(p => <ProductCard key={p._id} product={p} add={add}/>)}</div><div className="pagination">{Array.from({length:data.pages},(_,i)=><button className={page===i+1?"active":""} onClick={()=>setPage(i+1)} key={i}>{i+1}</button>)}</div></> : <div className="empty">No products match your search.</div>}
  </section>;
}

function ProductDetails({ add, user }) {
  const { id } = useParams();
  const [product,setProduct]=useState(null);
  const navigate=useNavigate();
  useEffect(()=>{ api.get(`/products/${id}`).then(r=>setProduct(r.data)).catch(()=>setProduct(null)); },[id]);
  const handleAdd=()=>{ if(!user){ navigate("/login",{state:{from:`/products/${id}`}}); return;} add(product); };
  if(!product) return <div className="empty">Loading product…</div>;
  return <section className="detail"><img src={product.image} alt={product.name}/><div><small>{product.category}</small><h1>{product.name}</h1><p>{product.description}</p><p><b>Store:</b> {product.store?.name}</p><p><b>Unit:</b> {product.unit}</p><p><b>Available:</b> {product.stock}</p><h2>{money(product.discountedPrice || product.price)} {product.discountedPrice && <del>{money(product.price)}</del>}</h2><button onClick={handleAdd}>Add to cart <ShoppingCart size={18}/></button></div></section>;
}

function Auth({ mode }) {
  const [form,setForm]=useState({name:"",email:"",password:"",photoURL:"",role:"customer"});
  const [error,setError]=useState("");
  const navigate=useNavigate();
  const submit=async e=>{
    e.preventDefault(); setError("");
    try {
      if(mode==="register"){ await api.post("/auth/register",form); navigate("/login"); return;}
      const {data}=await api.post("/auth/login",form); localStorage.setItem("gb_token",data.token); localStorage.setItem("gb_user",JSON.stringify(data.user)); window.location.assign(data.user.role==="admin"?"/admin":data.user.role==="manager"?"/manager":"/customer");
    } catch(e){ setError(e.message || "Authentication failed"); }
  };
  return <section className="auth"><form onSubmit={submit}><h1>{mode==="login"?"Welcome back":"Create account"}</h1>{error&&<div className="alert">{error}</div>}
    {mode==="register"&&<input required placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}
    <input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
    <input required type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
    {mode==="register"&&<><input placeholder="Photo URL" value={form.photoURL} onChange={e=>setForm({...form,photoURL:e.target.value})}/><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="customer">Normal User</option><option value="manager">Store Manager</option></select></>}
    <button>{mode==="login"?"Login":"Register"}</button><p>{mode==="login"?<>New here? <Link to="/register">Create an account</Link></>:<>Already registered? <Link to="/login">Login</Link></>}</p>
  </form></section>;
}

function Cart({ cart, setCart }) {
  const change=(id,delta)=>setCart(items=>items.map(i=>i.product._id===id?{...i,quantity:Math.max(1,i.quantity+delta)}:i));
  const remove=id=>setCart(items=>items.filter(i=>i.product._id!==id));
  const total=cart.reduce((s,i)=>s+(i.product.discountedPrice||i.product.price)*i.quantity,0);
  return <section><div className="section-title"><div><small>Your basket</small><h1>My cart</h1></div></div>{cart.length?<><div className="cart-list">{cart.map(i=><div className="cart-row" key={i.product._id}><img src={i.product.image} alt=""/><div><h3>{i.product.name}</h3><small>{i.product.store?.name}</small></div><div className="qty"><button onClick={()=>change(i.product._id,-1)}><Minus/></button><b>{i.quantity}</b><button onClick={()=>change(i.product._id,1)}><Plus/></button></div><b>{money((i.product.discountedPrice||i.product.price)*i.quantity)}</b><button className="remove" onClick={()=>remove(i.product._id)}><Trash2/></button></div>)}</div><aside className="summary"><h3>Cart summary</h3><p><span>Items</span><b>{cart.reduce((s,i)=>s+i.quantity,0)}</b></p><p><span>Total</span><b>{money(total)}</b></p><Link className="primary" to="/checkout">Proceed to checkout</Link></aside></>:<div className="empty">Your cart is empty. <Link to="/shop">Browse products</Link></div>}</section>;
}

function Checkout({ cart, setCart, user }) {
  const [address,setAddress]=useState({name:"",phone:"",address:"",city:"",postalCode:""});
  const [message,setMessage]=useState("");
  const navigate=useNavigate();
  const submit=async e=>{
    e.preventEvent?.(); e.preventDefault();
    if(!cart.length){setMessage("Cart is empty");return;}
    const store=cart[0].product.store?._id;
    const items=cart.map(i=>({product:i.product._id,name:i.product.name,price:i.product.discountedPrice||i.product.price,quantity:i.quantity}));
    const total=items.reduce((s,i)=>s+i.price*i.quantity,0);
    try{await api.post("/orders",{store,items,address,total}); setCart([]); localStorage.removeItem("gb_cart"); setMessage("Order placed successfully"); setTimeout(()=>navigate("/customer"),800);}catch(e){setMessage(e.message||"Could not place order");}
  };
  if(!user) return <Navigate to="/login"/>;
  return <section className="checkout"><form onSubmit={submit}><h1>Delivery address</h1>{message&&<div className="alert">{message}</div>}<input required placeholder="Full name" value={address.name} onChange={e=>setAddress({...address,name:e.target.value})}/><input required placeholder="Phone" value={address.phone} onChange={e=>setAddress({...address,phone:e.target.value})}/><input required placeholder="Address" value={address.address} onChange={e=>setAddress({...address,address:e.target.value})}/><input required placeholder="City" value={address.city} onChange={e=>setAddress({...address,city:e.target.value})}/><input placeholder="Postal code" value={address.postalCode} onChange={e=>setAddress({...address,postalCode:e.target.value})}/><button>Place COD order</button></form></section>;
}

function Stats({ endpoint }) {
  const [stats,setStats]=useState(null);
  useEffect(()=>{api.get(endpoint).then(r=>setStats(Array.isArray(r.data)?{
    totalOrders:r.data.length,
    pendingOrders:r.data.filter(o=>["Pending","Processing"].includes(o.status)).length,
    completedOrders:r.data.filter(o=>o.status==="Delivered").length,
    cancelledOrders:r.data.filter(o=>o.status==="Cancelled").length
  }:r.data)).catch(()=>setStats(null));},[endpoint]);
  if(!stats) return <div className="empty">Loading dashboard…</div>;
  return <div className="stats">{Object.entries(stats).map(([k,v])=><div key={k}><small>{k.replace(/([A-Z])/g," $1")}</small><b>{/sales|revenue/i.test(k) ? money(v) : v}</b></div>)}</div>;
}

function Dashboard({ user }) {
  const [orders,setOrders]=useState([]);
  useEffect(()=>{api.get("/orders/mine").then(r=>setOrders(r.data)).catch(()=>setOrders([]));},[]);
  const admin=user?.role==="admin";
  const manager=user?.role==="manager";
  return <section className="dashboard"><div className="dash-head"><div><small>{admin?"Administration":manager?"Store operations":"My account"}</small><h1>{admin?"Admin dashboard":manager?"Manager dashboard":"Customer dashboard"}</h1></div></div>
    <Stats endpoint={admin?"/dashboard/admin":manager?"/dashboard/manager":"/orders/mine"}/>
    <h2>Orders</h2>{orders.length?<div className="table-wrap"><table><thead><tr><th>Order</th><th>Store</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o._id}><td>{o.orderNumber}</td><td>{o.store?.name || "—"}</td><td>{money(o.total)}</td><td>{o.paymentStatus}</td><td>{o.status}</td></tr>)}</tbody></table></div>:<div className="empty">No orders placed yet.</div>}
  </section>;
}

function Assistant() {
  const [open,setOpen]=useState(false);
  const [message,setMessage]=useState("");
  const [messages,setMessages]=useState([{from:"bot",text:"Hi! Tell me what you’re cooking or what you need for the week."}]);
  const [loading,setLoading]=useState(false);
  const send=async e=>{
    e.preventDefault(); if(!message.trim())return;
    const text=message; setMessages(m=>[...m,{from:"user",text}]); setMessage(""); setLoading(true);
    try{const {data}=await api.post("/ai/chat",{message:text}); setMessages(m=>[...m,{from:"bot",text:data.reply}]);}
    catch(error){setMessages(m=>[...m,{from:"bot",text:error.message||"The assistant is unavailable."}]);}
    finally{setLoading(false);}
  };
  return <><button className="assistant-toggle" onClick={()=>setOpen(!open)}><Bot/> Assistant</button>{open&&<div className="assistant"><div className="assistant-head"><b>Grocery assistant</b><button onClick={()=>setOpen(false)}>×</button></div><div className="messages">{messages.map((m,i)=><p className={m.from} key={i}>{m.text}</p>)}{loading&&<p className="bot">Thinking…</p>}</div><form onSubmit={send}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Ask for a grocery list…"/><button><Send/></button></form></div>}</>;
}

function Protected({ user, roles, children }) {
  if(!user) return <Navigate to="/login"/>;
  if(roles && !roles.includes(user.role)) return <Navigate to="/"/>;
  return children;
}

export default function App() {
  const [user,setUser]=useState(storedUser);
  const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem("gb_cart"))||[];}catch{return[];}});
  useEffect(()=>localStorage.setItem("gb_cart",JSON.stringify(cart)),[cart]);
  const add=product=>setCart(items=>{
    const found=items.find(i=>i.product._id===product._id);
    return found?items.map(i=>i.product._id===product._id?{...i,quantity:i.quantity+1}:i):[...items,{product,quantity:1}];
  });
  const count=cart.reduce((sum,i)=>sum+i.quantity,0);
  return <><Navbar user={user} cartCount={count}/><main>
    <Routes>
      <Route path="/" element={<Home add={add}/>}/>
      <Route path="/shop" element={<Shop add={add}/>}/>
      <Route path="/products/:id" element={<ProductDetails add={add} user={user}/>}/>
      <Route path="/login" element={<Auth mode="login"/>}/>
      <Route path="/register" element={<Auth mode="register"/>}/>
      <Route path="/cart" element={<Cart cart={cart} setCart={setCart}/>}/>
      <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} user={user}/>}/>
      <Route path="/admin" element={<Protected user={user} roles={["admin"]}><Dashboard user={user}/></Protected>}/>
      <Route path="/manager" element={<Protected user={user} roles={["manager"]}><Dashboard user={user}/></Protected>}/>
      <Route path="/customer" element={<Protected user={user} roles={["customer"]}><Dashboard user={user}/></Protected>}/>
      <Route path="*" element={<section className="empty"><h1>404</h1><p>Page not found.</p><Link to="/">Go home</Link></section>}/>
    </Routes>
  </main><Assistant/><Footer/></>;
}
