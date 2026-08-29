import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import {createClient} from "@supabase/supabase-js";
import {ShoppingBag,Heart,User,Menu,X,ArrowRight,Trash2,Plus,Minus} from "lucide-react";
import "./style.css";

const supabase=createClient("https://gaxrtrdubqrxsoxxwzoc.supabase.co","sb_publishable__wOE8ooEagPBFGEMMKKiEw_GKXdv50B");
const money=n=>"Rs "+Number(n).toLocaleString("en-PK");

function App(){
 const [products,setProducts]=useState([]),[cart,setCart]=useState([]),[drawer,setDrawer]=useState(false),[auth,setAuth]=useState(false),[email,setEmail]=useState("");
 useEffect(()=>{load(); supabase.auth.getSession().then(({data})=>setAuth(!!data.session))},[]);
 async function load(){const {data}=await supabase.from("products").select("*,categories(name),product_variants(*)").eq("is_active",true).order("created_at",{ascending:false});setProducts(data||[])}
 function add(p){let v=p.product_variants?.[0]; setCart(c=>{let e=c.find(x=>x.id===p.id);return e?c.map(x=>x.id===p.id?{...x,q:x.q+1}:x):[...c,{...p,q:1,v}]});setDrawer(true)}
 const total=cart.reduce((s,x)=>s+x.price*x.q,0);
 async function login(){if(!email)return; const {error}=await supabase.auth.signInWithOtp({email});alert(error?error.message:"Check your email for the secure sign-in link.");}
 return <><header><div className="top">FREE DELIVERY ON ORDERS ABOVE RS 5,000</div><nav><button className="icon"><Menu/></button><div className="logo">HEDONS<span>®</span></div><div className="links"><a href="#shop">SHOP</a><a href="#new">NEW ARRIVALS</a><a href="#about">ABOUT</a></div><div className="actions"><button className="icon" onClick={()=>{let e=prompt("Enter email for sign in");if(e){setEmail(e);setTimeout(login,0)}}}><User/></button><button className="icon"><Heart/></button><button className="icon bag" onClick={()=>setDrawer(true)}><ShoppingBag/><b>{cart.length}</b></button></div></nav></header>
 <main>
 <section className="hero"><div className="heroCopy"><p>HEDONS / 2026</p><h1>OWN<br/>YOUR<br/><i>EDGE.</i></h1><button onClick={()=>document.getElementById("shop").scrollIntoView({behavior:"smooth"})}>SHOP THE COLLECTION <ArrowRight size={18}/></button></div><div className="heroImg"/></section>
 <section className="statement"><p>BUILT FOR THE MODERN MAN. PREMIUM ESSENTIALS. SHARP SILHOUETTES. NO COMPROMISE.</p></section>
 <section id="shop" className="shop"><div className="sectionHead"><div><p>THE COLLECTION</p><h2>ESSENTIALS, ELEVATED.</h2></div><span>{products.length} PRODUCTS</span></div><div className="grid">{products.map((p,i)=><article className="card" key={p.id}><div className="pic"><img src={p.image_url} alt={p.name}/>{p.is_featured&&<em>FEATURED</em>}<button className="heart"><Heart size={19}/></button></div><div className="productInfo"><div><h3>{p.name}</h3><p>{p.categories?.name||"HEDONS"}</p></div><strong>{money(p.price)}</strong></div><button className="add" onClick={()=>add(p)}>ADD TO BAG</button></article>)}</div></section>
 <section id="about" className="about"><p>EST. 2026 / PAKISTAN</p><h2>LESS NOISE.<br/><i>MORE YOU.</i></h2><p>HEDONS creates confident, wearable pieces for the everyday uniform.</p></section>
 </main>
 <footer><div className="logo">HEDONS<span>®</span></div><p>PREMIUM MEN'S ESSENTIALS</p><p>© 2026 HEDONS</p></footer>
 {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}><aside onClick={e=>e.stopPropagation()}><div className="cartHead"><h2>YOUR BAG</h2><button className="icon" onClick={()=>setDrawer(false)}><X/></button></div>{cart.length===0?<div className="empty">Your bag is empty.</div>:<><div className="cartItems">{cart.map(x=><div className="cartItem" key={x.id}><img src={x.image_url}/><div><h3>{x.name}</h3><p>{money(x.price)}</p><div className="qty"><button onClick={()=>setCart(c=>c.map(a=>a.id===x.id?{...a,q:Math.max(1,a.q-1)}:a))}><Minus size={14}/></button>{x.q}<button onClick={()=>setCart(c=>c.map(a=>a.id===x.id?{...a,q:a.q+1}:a))}><Plus size={14}/></button></div></div><button className="icon" onClick={()=>setCart(c=>c.filter(a=>a.id!==x.id))}><Trash2 size={17}/></button></div>)}</div><div className="checkout"><div><span>TOTAL</span><b>{money(total)}</b></div><button onClick={()=>alert("Checkout flow is ready for the next stage. Sign in and shipping details will be connected next.")}>CHECKOUT <ArrowRight size={18}/></button></div></>}</aside></div>}
 </>}
createRoot(document.getElementById("root")).render(<App/>);
