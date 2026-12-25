import React, { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, ShoppingCart, Menu, Search, Minus, Plus, Trash2, Bot, Send, ChevronLeft, ChevronRight } from "lucide-react";
import api from "./api";

const money = value => `৳${Number(value || 0).toLocaleString()}`;
const storedUser = () => { try { return JSON.parse(localStorage.getItem("gb_user")); } catch { return null; } };
const demoProducts = [
  { _id:"demo-eggs", name:"Farm Fresh Eggs", category:"Eggs", unit:"12 pcs", price:240, discountedPrice:210, stock:48, image:"https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f", store:{name:"Fresh Valley Market"} },
  { _id:"demo-rice", name:"Premium Rice", category:"Rice", unit:"5 kg", price:720, discountedPrice:680, stock:30, image:"https://images.unsplash.com/photo-1586201375761-83865001e31c", store:{name:"Fresh Valley Market"} },
  { _id:"demo-tomatoes", name:"Red Tomatoes", category:"Vegetables", unit:"1 kg", price:90, discountedPrice:75, stock:18, image:"https://images.unsplash.com/photo-1546094096-0df4bcaaa337", store:{name:"Fresh Valley Market"} },
  { _id:"demo-bananas", name:"Fresh Bananas", category:"Fruits", unit:"12 pcs", price:140, discountedPrice:120, stock:35, image:"https://images.unsplash.com/photo-1603833665858-e61d17a86224", store:{name:"Fresh Valley Market"} },
  { _id:"demo-milk", name:"Whole Milk", category:"Dairy", unit:"1 litre", price:110, discountedPrice:95, stock:22, image:"https://images.unsplash.com/photo-1550583724-b2692b85b150", store:{name:"Fresh Valley Market"} },
  { _id:"demo-bread", name:"Brown Bread", category:"Bakery", unit:"1 loaf", price:130, discountedPrice:110, stock:10, image:"https://images.unsplash.com/photo-1509440159596-0249088772ff", store:{name:"Fresh Valley Market"} }
];

function Navbar({ user, cartCount }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const updateNavbar = () => setScrolled(window.scrollY > 24);
    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });
    return () => window.removeEventListener("scroll", updateNavbar);
  }, []);
  const logout = () => { localStorage.removeItem("gb_token"); localStorage.removeItem("gb_user"); navigate("/login"); window.location.reload(); };
  return <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
    <Link className="brand" to="/"><Leaf /> GreenBasket</Link>
    <button className="menu" onClick={() => setOpen(!open)} aria-label="Menu"><Menu /></button>
    <div className={`navlinks ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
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
  const [products, setProducts] = useState(demoProducts);
  const [heroIndex,setHeroIndex]=useState(0);
  const heroSlides=[
    {eyebrow:"Fresh from trusted stores",title:"Good groceries, made simple.",description:"Shop seasonal produce and everyday essentials from local stores you can trust.",image:"https://images.unsplash.com/photo-1542838132-92c53300491e",accent:"Fresh produce",meta:"Picked for quality"},
    {eyebrow:"Everyday value",title:"Your weekly basket, thoughtfully priced.",description:"Find dependable staples, current offers, and everything for the week's meals.",image:"https://images.unsplash.com/photo-1543168256-418811576931",accent:"Weekly essentials",meta:"Better value, less effort"},
    {eyebrow:"Local delivery",title:"From neighbourhood stores to your door.",description:"Browse nearby groceries and enjoy convenient delivery on your schedule.",image:"https://images.unsplash.com/photo-1606787366850-de6330128bfc",accent:"Convenient delivery",meta:"Fresh and carefully packed"}
  ];
  useEffect(() => { api.get("/products?limit=8").then(r => setProducts(r.data.products?.length ? r.data.products : demoProducts)).catch(() => setProducts(demoProducts)); }, []);
  useEffect(() => {
    const timer=setInterval(()=>setHeroIndex(index=>(index+1)%heroSlides.length),6000);
    return ()=>clearInterval(timer);
  },[]);
  const slide=heroSlides[heroIndex];
  return <>
    <header className="hero slider-hero">
      <AnimatePresence mode="wait">
        <motion.div className="hero-slide" key={heroIndex} initial={{ opacity:0, x:55 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-55 }} transition={{ duration:.55,ease:"easeOut" }}>
          <motion.div className="hero-copy" initial={{ opacity:0,y:22 }} animate={{ opacity:1,y:0 }} transition={{ delay:.12 }}>
            <span className="hero-eyebrow">{slide.eyebrow}</span>
            <h1>{slide.title}</h1>
            <p>{slide.description}</p>
            <div className="hero-actions"><Link className="primary" to="/shop">Shop groceries</Link><Link className="hero-secondary" to="/shop">View offers</Link></div>
            <div className="hero-trust"><span>Freshly sourced</span><i/><span>Secure checkout</span><i/><span>Local delivery</span></div>
          </motion.div>
          <motion.div className="hero-image" initial={{opacity:0,scale:.98}} animate={{opacity:1,scale:1}} transition={{duration:.65}}>
            <img src={slide.image} alt="Fresh groceries"/>
            <div className="hero-image-note"><small>{slide.accent}</small><strong>{slide.meta}</strong></div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
      <div className="hero-controls">
        <button onClick={()=>setHeroIndex(index=>(index-1+heroSlides.length)%heroSlides.length)} aria-label="Previous slide"><ChevronLeft/></button>
        <span>0{heroIndex+1} <b>/ 0{heroSlides.length}</b></span>
        <button onClick={()=>setHeroIndex(index=>(index+1)%heroSlides.length)} aria-label="Next slide"><ChevronRight/></button>
      </div>
      <div className="hero-progress">{heroSlides.map((_,index)=><button key={index} className={heroIndex===index?"active":""} onClick={()=>setHeroIndex(index)} aria-label={`Show slide ${index+1}`}><span/></button>)}</div>
    </header>
    <section><div className="section-title"><div><small>Marketplace</small><h2>Featured groceries</h2></div><Link to="/shop">Explore all →</Link></div>
      {products.length ? <div className="grid">{products.map(p => <ProductCard key={p._id} product={p} add={add}/>)}</div> : <div className="empty">No featured products yet.</div>}
    </section>
    <section className="benefits"><h2>Why choose GreenBasket?</h2><div className="benefit-grid">{[["Fresh quality","Carefully selected, fresh essentials."],["Great value","Fair prices and frequent offers."],["Fast delivery","Convenient delivery to your door."],["Secure checkout","Safe, reliable order processing."]].map(([h,p]) => <div key={h}><Leaf/><h3>{h}</h3><p>{p}</p></div>)}</div></section>
  </>;
}

function Shop({ add }) {
  const [data, setData] = useState({ products: demoProducts, pages: 1 });
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("");
  const [page,setPage]=useState(1);
  useEffect(() => { api.get("/products", { params: { search, category, page, limit: 12 } }).then(r => setData(r.data.products?.length ? r.data : {products:demoProducts,pages:1})).catch(() => setData({products:demoProducts,pages:1})); }, [search,category,page]);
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
  const [itemToRemove,setItemToRemove]=useState(null);
  useEffect(()=>{
    if(!itemToRemove) return undefined;
    const closeOnEscape=event=>{if(event.key==="Escape")setItemToRemove(null);};
    window.addEventListener("keydown",closeOnEscape);
    return ()=>window.removeEventListener("keydown",closeOnEscape);
  },[itemToRemove]);
  const change=(id,delta)=>setCart(items=>items.map(i=>i.product._id===id?{...i,quantity:Math.max(1,i.quantity+delta)}:i));
  const remove=()=>{
    setCart(items=>items.filter(i=>i.product._id!==itemToRemove.product._id));
    setItemToRemove(null);
  };
  const total=cart.reduce((s,i)=>s+(i.product.discountedPrice||i.product.price)*i.quantity,0);
  return <section>
    <div className="section-title"><div><small>Your basket</small><h1>My cart</h1></div></div>
    {cart.length?<>
      <div className="cart-list">{cart.map(i=><div className="cart-row" key={i.product._id}>
        <img src={i.product.image} alt=""/>
        <div><h3>{i.product.name}</h3><small>{i.product.store?.name}</small></div>
        <div className="qty"><button aria-label={`Decrease ${i.product.name} quantity`} onClick={()=>change(i.product._id,-1)}><Minus/></button><b>{i.quantity}</b><button aria-label={`Increase ${i.product.name} quantity`} onClick={()=>change(i.product._id,1)}><Plus/></button></div>
        <b>{money((i.product.discountedPrice||i.product.price)*i.quantity)}</b>
        <button className="remove" aria-label={`Remove ${i.product.name} from cart`} onClick={()=>setItemToRemove(i)}><Trash2/></button>
      </div>)}</div>
      <aside className="summary"><h3>Cart summary</h3><p><span>Items</span><b>{cart.reduce((s,i)=>s+i.quantity,0)}</b></p><p><span>Total</span><b>{money(total)}</b></p><Link className="primary" to="/checkout">Proceed to checkout</Link></aside>
    </>:<div className="empty">Your cart is empty. <Link to="/shop">Browse products</Link></div>}
    {itemToRemove&&<div className="cart-modal-backdrop" onClick={event=>{if(event.target===event.currentTarget)setItemToRemove(null);}}>
      <div className="cart-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="remove-item-title" aria-describedby="remove-item-description">
        <h2 id="remove-item-title">Remove item?</h2>
        <p id="remove-item-description">Remove {itemToRemove.product.name} from your cart?</p>
        <div className="cart-confirm-actions">
          <button className="cart-cancel-button" autoFocus onClick={()=>setItemToRemove(null)}>Keep item</button>
          <button className="cart-delete-button" onClick={remove}>Remove item</button>
        </div>
      </div>
    </div>}
  </section>;
}

function Checkout({ cart, setCart, user }) {
  const [address,setAddress]=useState({name:"",phone:"",address:"",city:"",postalCode:""});
  const [message,setMessage]=useState("");
  const [paymentMethod,setPaymentMethod]=useState("cod");
  const navigate=useNavigate();
  const submit=async e=>{
    e.preventDefault();
    if(!cart.length){setMessage("Cart is empty");return;}
    const store=cart[0].product.store?._id;
    const items=cart.map(i=>({product:i.product._id,name:i.product.name,price:i.product.discountedPrice||i.product.price,quantity:i.quantity}));
    const total=items.reduce((s,i)=>s+i.price*i.quantity,0);
    try{
      const {data:order}=await api.post("/orders",{store,items,address,total});
      if(paymentMethod==="stripe"){
        const {data}=await api.post("/payments/checkout-session",{orderId:order._id});
        if(data.url){window.location.assign(data.url);return;}
      }
      setCart([]); localStorage.removeItem("gb_cart"); setMessage("Order placed successfully"); setTimeout(()=>navigate("/customer"),800);
    }catch(e){setMessage(e.message||"Could not place order");}
  };
  if(!user) return <Navigate to="/login"/>;
  return <section className="checkout"><form onSubmit={submit}><h1>Delivery address</h1>{message&&<div className="alert">{message}</div>}<input required placeholder="Full name" value={address.name} onChange={e=>setAddress({...address,name:e.target.value})}/><input required placeholder="Phone" value={address.phone} onChange={e=>setAddress({...address,phone:e.target.value})}/><input required placeholder="Address" value={address.address} onChange={e=>setAddress({...address,address:e.target.value})}/><input required placeholder="City" value={address.city} onChange={e=>setAddress({...address,city:e.target.value})}/><input placeholder="Postal code" value={address.postalCode} onChange={e=>setAddress({...address,postalCode:e.target.value})}/><label className="payment-choice"><input type="radio" checked={paymentMethod==="cod"} onChange={()=>setPaymentMethod("cod")}/> Cash on Delivery</label><label className="payment-choice"><input type="radio" checked={paymentMethod==="stripe"} onChange={()=>setPaymentMethod("stripe")}/> Pay securely with Stripe</label><button>{paymentMethod==="stripe"?"Continue to Stripe":"Place COD order"}</button></form></section>;
}

function PaymentResult({ success, setCart }) {
  useEffect(()=>{ if(success){ setCart([]); localStorage.removeItem("gb_cart"); } },[success,setCart]);
  return <section className="empty"><h1>{success?"Payment successful":"Payment cancelled"}</h1><p>{success?"Stripe payment is being confirmed. Your order will update from the webhook.":"No charge was completed. You can return to checkout."}</p><Link to={success?"/customer":"/checkout"}>{success?"View dashboard":"Return to checkout"}</Link></section>;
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

function Dashboard({ user, add }) {
  const [orders,setOrders]=useState([]);
  const [ordersLoaded,setOrdersLoaded]=useState(false);
  const [ordersError,setOrdersError]=useState("");
  const [managers,setManagers]=useState([]);
  const [transactions,setTransactions]=useState([]);
  const [products,setProducts]=useState([]);
  const [catalog,setCatalog]=useState([]);
  const [tab,setTab]=useState("overview");
  const [product,setProduct]=useState({name:"",description:"",image:"",category:"Vegetables",unit:"1 kg",price:"",discountedPrice:"",stock:""});
  const [imageFile,setImageFile]=useState(null);
  const [uploadingImage,setUploadingImage]=useState(false);
  const [message,setMessage]=useState("");
  const admin=user?.role==="admin";
  const manager=user?.role==="manager";

  const loadOrders=()=>{
    setOrdersLoaded(false);
    api.get("/orders/mine")
      .then(r=>{setOrders(r.data);setOrdersError("");})
      .catch(error=>setOrdersError(error.message||"Could not load orders."))
      .finally(()=>setOrdersLoaded(true));
  };
  const load=()=>{
    loadOrders();
    if(admin){api.get("/admin/managers").then(r=>setManagers(r.data)).catch(()=>setManagers([]));api.get("/admin/transactions").then(r=>setTransactions(r.data)).catch(()=>setTransactions([]));}
    if(manager){api.get("/products/manager/mine").then(r=>setProducts(r.data)).catch(()=>setProducts([]));}
  };
  useEffect(load,[]);
  useEffect(()=>{
    const refreshOrders=()=>{if(document.visibilityState!=="hidden")loadOrders();};
    window.addEventListener("focus",refreshOrders);
    document.addEventListener("visibilitychange",refreshOrders);
    return ()=>{
      window.removeEventListener("focus",refreshOrders);
      document.removeEventListener("visibilitychange",refreshOrders);
    };
  },[]);
  useEffect(()=>{
    if(user?.role!=="customer") return undefined;
    let active=true;
    const refreshCatalog=()=>{
      if(document.visibilityState==="hidden") return;
      api.get("/products",{params:{page:1,limit:8,refresh:Date.now()},headers:{"Cache-Control":"no-cache"}})
        .then(r=>{if(active)setCatalog(r.data.products||[]);})
        .catch(()=>{if(active)setCatalog([]);});
    };
    refreshCatalog();
    const interval=window.setInterval(refreshCatalog,15000);
    window.addEventListener("focus",refreshCatalog);
    document.addEventListener("visibilitychange",refreshCatalog);
    return ()=>{
      active=false;
      window.clearInterval(interval);
      window.removeEventListener("focus",refreshCatalog);
      document.removeEventListener("visibilitychange",refreshCatalog);
    };
  },[user?.role]);

  const toggleManager=async id=>{
    const managerItem=managers.find(m=>m._id===id);
    await api.patch(`/admin/managers/${id}/status`,{active:!managerItem.active});
    load();
  };
  const updateOrder=async (id,status)=>{await api.patch(`/orders/${id}/status`,{status});load();};
  const cancelOrder=async id=>{await api.patch(`/orders/${id}/cancel`);load();};
  const saveProduct=async e=>{
    e.preventDefault();
    setMessage("");
    try{
      let image=product.image;
      if(imageFile){
        setUploadingImage(true);
        const form=new FormData();
        form.append("image",imageFile);
        const uploaded=await api.post("/uploads/image",form,{headers:{"Content-Type":"multipart/form-data"}});
        image=uploaded.data.url;
      }
      if(!image) throw new Error("Upload a product image or provide an image URL");
      await api.post("/products",{...product,image,price:Number(product.price),discountedPrice:Number(product.discountedPrice)||undefined,stock:Number(product.stock)});
      setMessage("Product added");
      setProduct({name:"",description:"",image:"",category:"Vegetables",unit:"1 kg",price:"",discountedPrice:"",stock:""});
      setImageFile(null);
      load();
    }catch(error){setMessage(error.message||"Could not add product");}
    finally{setUploadingImage(false);}
  };
  const deleteProduct=async id=>{await api.delete(`/products/${id}`);load();};

  const ordersTable=(canCancel=false,canUpdate=false)=><div className="table-wrap"><table><thead><tr><th>Order</th><th>Store</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead><tbody>{orders.map(o=><tr key={o._id}><td>{o.orderNumber}</td><td>{o.store?.name||"—"}</td><td>{money(o.total)}</td><td>{o.paymentStatus}</td><td>{o.status}</td><td>{canCancel&&["Pending","Processing"].includes(o.status)&&<button onClick={()=>cancelOrder(o._id)}>Cancel</button>}{canUpdate&&<select defaultValue={o.status} onChange={e=>updateOrder(o._id,e.target.value)}>{["Pending","Processing","Confirm","Ready for Delivery","Out for Delivery","Delivered","Cancelled"].map(s=><option key={s}>{s}</option>)}</select>}</td></tr>)}</tbody></table></div>;
  const ordersContent=(canCancel=false,canUpdate=false)=>ordersError?<div className="alert">{ordersError} <button onClick={loadOrders}>Retry</button></div>:!ordersLoaded?<div className="empty">Loading orders…</div>:orders.length?ordersTable(canCancel,canUpdate):<div className="empty">No orders yet.</div>;

  return <section className="dashboard">
    <div className="dash-head"><small>{admin?"Administration":manager?"Store operations":"My account"}</small><h1>{admin?"Admin dashboard":manager?"Manager dashboard":"Customer dashboard"}</h1></div>
    <div className="dashboard-tabs">{["overview","orders",...(admin?["managers","transactions"]:manager?["products"]:user?.role==="customer"?["products"]:[])].map(t=><button className={tab===t?"active":""} onClick={()=>setTab(t)} key={t}>{t==="products"&&user?.role==="customer"?"shop products":t}</button>)}</div>
    {tab==="overview"&&<><Stats endpoint={admin?"/dashboard/admin":manager?"/dashboard/manager":"/orders/mine"}/><h2>Recent orders</h2>{ordersContent(!admin&&!manager,manager)}{user?.role==="customer"&&<><div className="section-title customer-catalog-title"><div><small>Just added</small><h2>New in the marketplace</h2></div><button className="outline" onClick={()=>setTab("products")}>Browse products</button></div>{catalog.length?<div className="grid">{catalog.slice(0,4).map(p=><ProductCard key={p._id} product={p} add={add}/>)}</div>:<div className="empty">No products available right now.</div>}</>}</>}
    {tab==="orders"&&ordersContent(!admin&&!manager,manager)}
    {tab==="managers"&&<div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Action</th></tr></thead><tbody>{managers.map(m=><tr key={m._id}><td>{m.name}</td><td>{m.email}</td><td>{m.active?"Active":"Inactive"}</td><td><button onClick={()=>toggleManager(m._id)}>{m.active?"Deactivate":"Activate"}</button></td></tr>)}</tbody></table></div>}
    {tab==="transactions"&&<div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead><tbody>{transactions.map(t=><tr key={t._id}><td>{t.transactionId||"—"}</td><td>{t.orderNumber}</td><td>{t.customer?.name||"—"}</td><td>{money(t.total)}</td><td>{t.paymentStatus}</td></tr>)}</tbody></table></div>}
    {tab==="products"&&user?.role==="customer"&&(catalog.length?<div className="grid">{catalog.map(p=><ProductCard key={p._id} product={p} add={add}/>)}</div>:<div className="empty">No products available right now.</div>)}
    {tab==="products"&&<>
      <h2>My store products</h2>
      <div className="grid manager-products">{products.map(p=><article className="product-card" key={p._id}><img src={p.image} alt={p.name}/><div className="product-body"><h3>{p.name}</h3><p>{p.stock} {p.unit} · {money(p.discountedPrice||p.price)}</p><button onClick={()=>deleteProduct(p._id)}>Delete</button></div></article>)}</div>
      <h2>Add product</h2>
      {message&&<div className="alert">{message}</div>}
      <form className="product-form" onSubmit={saveProduct}>
        {Object.entries({name:"Product name",description:"Description",category:"Category",unit:"Unit",price:"Price",discountedPrice:"Discounted price",stock:"Stock"}).map(([key,label])=><input required={["name","category","unit","price","stock"].includes(key)} key={key} value={product[key]} placeholder={label} onChange={e=>setProduct({...product,[key]:e.target.value})}/>)}
        <label className="image-upload-field"><span>Upload product/dish image</span><input required={!product.image&&!imageFile} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setImageFile(e.target.files?.[0]||null)}/></label>
        <input value={product.image} placeholder="Or paste an image URL" onChange={e=>setProduct({...product,image:e.target.value})}/>
        <button disabled={uploadingImage}>{uploadingImage?"Uploading image…":"Add product"}</button>
      </form>
    </>}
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
  const [cartMessage,setCartMessage]=useState("");
  useEffect(()=>localStorage.setItem("gb_cart",JSON.stringify(cart)),[cart]);
  const add=product=>{
    if(!product) return;
    const productId=product._id || product.id;
    if(!productId) return;
    setCart(items=>{
      const found=items.find(i=>(i.product._id||i.product.id)===productId);
      return found
        ? items.map(i=>(i.product._id||i.product.id)===productId ? {...i,quantity:i.quantity+1} : i)
        : [...items,{product:{...product,_id:productId},quantity:1}];
    });
    setCartMessage(`${product.name || "Product"} added to cart`);
    window.clearTimeout(window.__greenBasketCartToast);
    window.__greenBasketCartToast=window.setTimeout(()=>setCartMessage(""),2200);
  };
  const count=cart.reduce((sum,i)=>sum+i.quantity,0);
  return <><Navbar user={user} cartCount={count}/>{cartMessage&&<div className="cart-toast" role="status">{cartMessage}</div>}<main>
    <Routes>
      <Route path="/" element={<Home add={add}/>}/>
      <Route path="/shop" element={<Shop add={add}/>}/>
      <Route path="/products/:id" element={<ProductDetails add={add} user={user}/>}/>
      <Route path="/login" element={<Auth mode="login"/>}/>
      <Route path="/register" element={<Auth mode="register"/>}/>
      <Route path="/cart" element={<Cart cart={cart} setCart={setCart}/>}/>
      <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} user={user}/>}/>
      <Route path="/payment/success" element={<PaymentResult success setCart={setCart}/>}/>
      <Route path="/payment/cancel" element={<PaymentResult success={false} setCart={setCart}/>}/>
      <Route path="/admin" element={<Protected user={user} roles={["admin"]}><Dashboard user={user} add={add}/></Protected>}/>
      <Route path="/manager" element={<Protected user={user} roles={["manager"]}><Dashboard user={user} add={add}/></Protected>}/>
      <Route path="/customer" element={<Protected user={user} roles={["customer"]}><Dashboard user={user} add={add}/></Protected>}/>
      <Route path="*" element={<section className="empty"><h1>404</h1><p>Page not found.</p><Link to="/">Go home</Link></section>}/>
    </Routes>
  </main><Assistant/><Footer/></>;
}
