import { useState } from 'react'
import { Link, useParams, useSearchParams, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { products, categories } from './data'
import { useStore, read, write } from './store'
import { Grid, Img, Stars, Empty, money } from './ui'

const Cats = () => <div className="cats">{categories.map(c => <Link key={c.id} to={`/shop?cat=${c.id}`}><Img src={c.img} alt=""/><span>{c.name}</span></Link>)}</div>
export const Categories = () => <section><h1>Categories</h1><Cats/></section>

export function Home() {
  const {notify} = useStore()
  const top = [...products].sort((a,b) => b.sold-a.sold)
  return <>
    <div className="hero"><div><h1>Gear Up. Play Better. Perform Stronger.</h1><p>Equipment for ten sports, from the first net session to race day.</p>
      <Link className="btn" to="/shop">Shop now</Link> <Link className="btn alt" to="/categories">Explore categories</Link></div></div>
    <section><h2>Featured sports</h2><Cats/></section>
    <section><h2>Trending now</h2><Grid items={[...products].sort((a,b) => b.rating-a.rating).slice(0,4)}/></section>
    <div className="offer"><h2>10% off with code SPORT10</h2><p>Or ₹500 off orders above ₹3,000 with GEAR500.</p><Link className="btn" to="/shop">Use an offer</Link></div>
    <section><h2>Best sellers</h2><Grid items={top.slice(0,4)}/></section>
    <section><h2>What players say</h2><p className="muted">Sample testimonials for this demo.</p><div className="cols">
      {[['Asha','The racket arrived strung and ready.'],['Rohit','Filters made finding a bat quick.'],['Meera','My running shoes fit well.']].map(([n,t]) => <blockquote key={n}>“{t}”<footer>{n}</footer></blockquote>)}</div></section>
    <section><h2>Get offers by email</h2><form className="row" onSubmit={e => { e.preventDefault(); e.target.reset(); notify('Subscribed (demo)') }}>
      <input type="email" required aria-label="Email" placeholder="you@example.com"/><button className="btn">Subscribe</button></form></section>
  </>
}

export function Shop() {
  const [sp,setSp] = useSearchParams()
  const [limit,setLimit] = useState(12)
  const f = k => sp.get(k) || ''
  const set = (k,v) => { const n = new URLSearchParams(sp); v ? n.set(k,v) : n.delete(k); setSp(n,{replace:true}); setLimit(12) }
  const list = products.filter(p => `${p.name} ${p.brand} ${p.cname}`.toLowerCase().includes(f('q').toLowerCase())
      && (!f('cat') || p.cat===f('cat')) && (!f('brand') || p.brand===f('brand'))
      && p.price <= (+f('max') || Infinity) && p.rating >= +f('min'))
    .sort({low:(a,b) => a.price-b.price, high:(a,b) => b.price-a.price, new:(a,b) => b.id-a.id}[f('sort')] || ((a,b) => b.sold-a.sold))
  const Sel = (k,label,opts) => <label>{label}<select value={f(k)} onChange={e => set(k,e.target.value)}>{opts.map(([v,t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  return <section className="shop"><aside>
      {Sel('cat','Category',[['','All'],...categories.map(c => [c.id,c.name])])}
      {Sel('brand','Brand',[['','All'],...[...new Set(products.map(p => p.brand))].map(b => [b,b])])}
      {Sel('max','Price',[['','Any'],['500','Up to ₹500'],['1500','Up to ₹1,500'],['4000','Up to ₹4,000'],['12000','Up to ₹12,000']])}
      {Sel('min','Rating',[['','Any'],['4','4 and up'],['4.5','4.5 and up']])}
      {Sel('sort','Sort by',[['','Popularity'],['low','Price: low to high'],['high','Price: high to low'],['new','Newest']])}
      <button onClick={() => setSp({})}>Clear filters</button></aside>
    <div><h1>Shop</h1><p className="muted">{list.length} products</p>
      {list.length ? <Grid items={list.slice(0,limit)}/> : <h2>No products match. Clear a filter or change your search.</h2>}
      {limit < list.length && <button className="btn" onClick={() => setLimit(limit+12)}>Load more</button>}</div></section>
}

export function Product() {
  const {id} = useParams()
  const p = products.find(x => x.id===+id)
  return p ? <Detail key={p.id} p={p}/> : <Empty title="Product not found"/>
}
function Detail({p}) {
  const {add,wish,toggleWish} = useStore(), go = useNavigate()
  const [qty,setQty] = useState(1), [v,setV] = useState(p.variants[0]||'')
  return <><section className="detail"><Img src={p.img} alt={p.name}/><div>
      <p className="muted">{p.brand}, {p.cname}</p><h1>{p.name}</h1><Stars n={p.rating}/>
      <h2>{money(p.price)} <s>{money(p.mrp)}</s> <em>{Math.round(100-p.price/p.mrp*100)}% off</em></h2>
      <p>{p.desc}</p><p>{p.stock ? `In stock: ${p.stock}` : 'Out of stock'}</p>
      {v && <label>Size or variant<select value={v} onChange={e => setV(e.target.value)}>{p.variants.map(x => <option key={x}>{x}</option>)}</select></label>}
      <label>Quantity<input type="number" min="1" max={p.stock} value={qty} onChange={e => setQty(Math.max(1,Math.min(p.stock,Math.floor(+e.target.value)||1)))}/></label>
      <div className="row"><button className="btn" disabled={!p.stock} onClick={() => add(p,qty,v)}>Add to cart</button>
        <button className="btn alt" disabled={!p.stock} onClick={() => { add(p,qty,v); go('/checkout') }}>Buy now</button>
        <button onClick={() => toggleWish(p.id)}>{wish.includes(p.id)?'Remove from wishlist':'Add to wishlist'}</button></div></div></section>
    <section><h2>Reviews</h2><p className="muted">Sample reviews. Average {p.rating} of 5.</p><blockquote>“Good build for the price.”<footer>Kiran</footer></blockquote><blockquote>“Matched the description.”<footer>Sana</footer></blockquote></section>
    <section><h2>Related products</h2><Grid items={products.filter(x => x.cat===p.cat && x.id!==p.id)}/></section></>
}

function useTotals() {
  const {cart,coupon} = useStore()
  const lines = cart.map(i => ({...i,p:products.find(p => p.id===i.id)})).filter(i => i.p)
  const sub = lines.reduce((s,i) => s+i.p.price*i.qty, 0)
  const off = coupon==='SPORT10' ? Math.round(sub*.1) : coupon==='GEAR500' && sub>=3000 ? 500 : 0
  return {lines,sub,off,total:sub-off}
}
const Summary = ({t}) => <dl><dt>Subtotal</dt><dd>{money(t.sub)}</dd><dt>Discount</dt><dd>−{money(t.off)}</dd><dt><b>Total</b></dt><dd><b>{money(t.total)}</b></dd></dl>

export function Cart() {
  const {setCart,setCoupon,coupon,notify} = useStore(), t = useTotals()
  if (!t.lines.length) return <Empty title="Your cart is empty"/>
  const qty = (i,d) => setCart(c => c.map(x => x.key===i.key ? {...x,qty:Math.max(1,Math.min(i.p.stock,x.qty+d))} : x))
  const apply = e => { e.preventDefault(); const code = e.target.code.value.trim().toUpperCase()
    if (code==='SPORT10' || (code==='GEAR500' && t.sub>=3000)) { setCoupon(code); notify('Coupon applied') }
    else notify(code==='GEAR500' ? 'GEAR500 needs ₹3,000 or more' : 'Invalid coupon code') }
  return <section className="split"><div><h1>Cart</h1>{t.lines.map(i => <div className="line" key={i.key}>
      <Img src={i.p.img} alt=""/><div><Link to={`/product/${i.id}`}>{i.p.name}</Link><p>{money(i.p.price)} {i.variant}</p></div>
      <div className="row"><button aria-label="Decrease" onClick={() => qty(i,-1)}>−</button>{i.qty}<button aria-label="Increase" onClick={() => qty(i,1)}>+</button></div>
      <b>{money(i.p.price*i.qty)}</b><button onClick={() => { setCart(c => c.filter(x => x.key!==i.key)); notify('Removed from cart') }}>Remove</button></div>)}
      <Link to="/shop">Continue shopping</Link></div>
    <aside><form className="row" onSubmit={apply}><input name="code" aria-label="Coupon code" placeholder="Coupon code"/><button>Apply</button></form>
      {coupon && <button onClick={() => setCoupon('')}>Remove {coupon}</button>}<Summary t={t}/><Link className="btn" to="/checkout">Proceed to checkout</Link></aside></section>
}

export function Wishlist() {
  const {wish,toggleWish,add} = useStore()
  const list = products.filter(p => wish.includes(p.id))
  if (!list.length) return <Empty title="Your wishlist is empty"/>
  return <section><h1>Wishlist</h1>{list.map(p => <div className="line" key={p.id}><Img src={p.img} alt=""/>
    <Link to={`/product/${p.id}`}>{p.name}</Link><b>{money(p.price)}</b>
    <button className="btn" disabled={!p.stock} onClick={() => { add(p); toggleWish(p.id) }}>Move to cart</button>
    <button onClick={() => toggleWish(p.id)}>Remove</button></div>)}</section>
}

const rules = {
  name:[/\S{2,}/,'Enter your name'], email:[/^\S+@\S+\.\S+$/,'Enter a valid email'], phone:[/^[6-9]\d{9}$/,'Enter a 10-digit mobile number'],
  password:[/^.{8,}$/,'Use at least 8 characters'], address:[/.{8,}/,'Enter your full address'], city:[/\S{2,}/,'Enter your city'],
  state:[/\S{2,}/,'Enter your state'], pin:[/^[1-9]\d{5}$/,'Enter a 6-digit PIN code'], subject:[/\S{3,}/,'Enter a subject'], message:[/.{10,}/,'Write at least 10 characters'], confirm:[/./,'Confirm your password']}
function Form({fields,submit,onSubmit,initial={},children}) {
  const [v,setV] = useState(initial), [err,setErr] = useState({}), [show,setShow] = useState(false)
  const send = e => { e.preventDefault()
    const x = {}; fields.forEach(k => { if (!rules[k][0].test((v[k]||'').trim())) x[k] = rules[k][1] })
    if (fields.includes('confirm') && v.confirm!==v.password) x.confirm = 'Passwords do not match'
    setErr(x); if (!Object.keys(x).length) onSubmit(v, () => setV({})) }
  return <form className="form" noValidate onSubmit={send}>{fields.map(k => { const pw = k==='password'||k==='confirm'
      return <label key={k}>{{pin:'PIN code',phone:'Contact number',name:'Full name',confirm:'Confirm password'}[k] || k[0].toUpperCase()+k.slice(1)}
        <span className="row">{k==='message' ? <textarea rows="4" value={v[k]||''} onChange={e => setV({...v,[k]:e.target.value})}/> :
          <input type={pw&&!show?'password':'text'} value={v[k]||''} aria-invalid={!!err[k]} onChange={e => setV({...v,[k]:e.target.value})}/>}
          {pw && <button type="button" aria-label="Show or hide password" onClick={() => setShow(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button>}</span>
        {err[k] && <em role="alert">{err[k]}</em>}</label> })}
    {children}<button className="btn">{submit}</button></form>
}
const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).join('.')

export function Auth({register}) {
  const {setUser,notify} = useStore(), go = useNavigate()
  const [remember,setRemember] = useState(!!read('remember',''))
  const submit = async v => {
    const users = read('users',[]), email = v.email.trim().toLowerCase(), pw = await hash(v.password)
    let u = users.find(x => x.email===email)
    if (register) { if (u) return notify('That email is already registered'); u = {name:v.name.trim(),email,phone:v.phone,pw}; write('users',[...users,u]) }
    else { if (!u || u.pw!==pw) return notify('Email or password is incorrect'); write('remember', remember?email:'') }
    setUser({name:u.name,email,phone:u.phone}); notify(register?'Account created':'Logged in'); go('/') }
  return <section className="narrow"><h1>{register?'Register':'Login'}</h1><p className="note">Demo authentication stored in this browser. It is not production grade, so don’t use a real password.</p>
    <Form key={String(register)} fields={register?['name','email','phone','password','confirm']:['email','password']} initial={register?{}:{email:read('remember','')}} submit={register?'Create account':'Log in'} onSubmit={submit}>
      {!register && <label className="row"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/>Remember me</label>}</Form>
    <Link to={register?'/login':'/register'}>{register?'Have an account? Log in':'New here? Register'}</Link></section>
}

export function Checkout() {
  const {user,setCart,setCoupon} = useStore(), t = useTotals(), go = useNavigate()
  const [pay,setPay] = useState('Cash on Delivery'), [busy,setBusy] = useState(false)
  if (busy) return <div className="empty" role="status"><h2>Placing your order…</h2></div>
  if (!t.lines.length) return <Empty title="Add something before checking out"/>
  const place = v => { setBusy(true); setTimeout(() => {
    const order = {id:'SX-'+Date.now().toString(36).toUpperCase(),lines:t.lines,total:t.total,pay,v}
    write('order',order); setCart([]); setCoupon(''); go('/success') }, 900) }
  return <section className="split"><div><h1>Checkout</h1><Form fields={['name','email','phone','address','city','state','pin']} initial={user||{}} submit="Place order" onSubmit={place}>
      <fieldset><legend>Payment method</legend>{['Cash on Delivery','Demo online payment'].map(m => <label className="row" key={m}><input type="radio" name="pay" checked={pay===m} onChange={() => setPay(m)}/>{m}</label>)}</fieldset></Form></div>
    <aside><h2>Order summary</h2>{t.lines.map(i => <p key={i.key}>{i.p.name} × {i.qty}</p>)}<Summary t={t}/></aside></section>
}

export function Success() {
  const o = read('order',null)
  if (!o) return <Navigate to="/" replace/>
  return <section className="narrow"><h1>Order confirmed</h1><p>Order ID <b>{o.id}</b>. {o.pay}{o.pay.startsWith('Demo')?' (simulated, nothing charged)':''}.</p>
    {o.lines.map(i => <p key={i.key}>{i.p.name} {i.variant} × {i.qty}: {money(i.p.price*i.qty)}</p>)}<h2>Total {money(o.total)}</h2>
    <p>Deliver to {o.v.name}, {o.v.address}, {o.v.city}, {o.v.state} {o.v.pin}. Phone {o.v.phone}.</p><Link className="btn" to="/shop">Continue shopping</Link></section>
}

// export const About = () => <section className="narrow"><h1>About SportX</h1><p>SportX is a marketplace for players, from weekend cricketers to marathon trainees.</p>
//   <h2>Mission</h2><p>Make dependable sports gear easy to find and compare.</p><h2>Vision</h2><p>Everyone has the equipment to start playing.</p>
//   <h2>Why choose us?</h2><p>Ten sports in one place, clear prices and quick filters.</p><h2>Our commitment</h2><p>We encourage regular activity, safe equipment and the right fit.</p></section>
export const About = () => <>
  <div className="offer center">
    <h1>About SportX</h1>
    <p>A marketplace for players, from weekend cricketers to marathon trainees.</p>
  </div>
  <section>
    <div className="cols center">
      <h2>10 sports</h2><h2>30 products</h2><h2>2 payment options (demo)</h2>
    </div>
    <div className="cols">
      {[['🎯 Mission','Make dependable sports gear easy to find and compare.'],
        ['🔭 Vision','Everyone has the equipment to start playing.'],
        ['⭐ Why choose us?','Ten sports in one place, clear prices and quick filters.'],
        ['💪 Our commitment','We encourage regular activity, safe equipment and the right fit.']
      ].map(([title,text]) => <div className="info" key={title}><h2>{title}</h2><p>{text}</p></div>)}
    </div>
    <p className="center"><Link className="btn" to="/shop">Shop now</Link></p>
  </section>
</>
export function Contact() {
  const [sent,setSent] = useState(false)
  return <section className="narrow">
    <h1>Contact us</h1>
    <div>Email: support@sportx.example</div>
    <div>Phone: +91 98765 43210</div>
    <div>Location: Hyderabad, India</div>
    <br/>
    {sent && <p className="note" role="status">Message received. This is a demo, so nothing was sent.</p>}
    <Form fields={['name','email','subject','message']} submit="Send message" onSubmit={(_,clear) => { setSent(true); clear() }}/>
  </section>
}

export const NotFound = () => <Empty title="Page not found" to="/" cta="Go home"/>
