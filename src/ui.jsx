import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, ShoppingCart, Menu, Star, Search } from 'lucide-react'
import { useStore } from './store'
export const money = n => '₹' + n.toLocaleString('en-IN')
const fallback = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#dde3ea"/><circle cx="2" cy="1.5" r=".7" fill="#f4581c"/></svg>')
export const Img = ({src,alt}) => <img src={src} alt={alt} loading="lazy" onError={e => { e.currentTarget.onerror=null; e.currentTarget.src=fallback }}/>
export const Stars = ({n}) => <span className="stars"><Star size={14} fill="currentColor"/> {n}</span>
export function Card({p}) {
  const {add,wish,toggleWish} = useStore()
  return <article className="card">
    <Link to={`/product/${p.id}`}><Img src={p.img} alt={p.name}/></Link>
    <button className="heart" aria-label="Toggle wishlist" aria-pressed={wish.includes(p.id)} onClick={() => toggleWish(p.id)}><Heart size={18} fill={wish.includes(p.id)?'currentColor':'none'}/></button>
    <small>{p.brand}</small><h3>{p.name}</h3><Stars n={p.rating}/>
    <p><b>{money(p.price)}</b> <s>{money(p.mrp)}</s></p>
    <div className="row"><button className="btn" disabled={!p.stock} onClick={() => add(p)}>{p.stock?'Add to cart':'Sold out'}</button><Link to={`/product/${p.id}`}>Details</Link></div>
  </article>
}
export const Grid = ({items}) => <div className="grid">{items.map(p => <Card key={p.id} p={p}/>)}</div>
export const Empty = ({title,to='/shop',cta='Browse products'}) => <div className="empty"><h2>{title}</h2><Link className="btn" to={to}>{cta}</Link></div>
export function Navbar() {
  const [open,setOpen] = useState(false), [q,setQ] = useState('')
  const {cart,wish,user,setUser,notify} = useStore(), go = useNavigate()
  const search = v => { setQ(v); go(`/shop?q=${encodeURIComponent(v)}`, {replace:location.pathname==='/shop'}) }
  return <header className="nav">
    <Link to="/" className="logo">SportX</Link>
    <label className="search"><Search size={16}/><input aria-label="Search products" placeholder="Search gear" value={q} onChange={e => search(e.target.value)}/></label>
    <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu/></button>
    <nav className={open?'open':''} onClick={() => setOpen(false)}>
      {['Home','Shop','Categories','About','Contact'].map(n => <NavLink key={n} to={n==='Home'?'/':'/'+n.toLowerCase()}>{n}</NavLink>)}
      {user ? <button onClick={() => { setUser(null); notify('Logged out') }}>Log out {user.name.split(' ')[0]}</button> : <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}
      <Link to="/wishlist" aria-label="Wishlist"><Heart size={20}/> {wish.length}</Link>
      <Link to="/cart" aria-label="Cart"><ShoppingCart size={20}/> {cart.reduce((s,i) => s+i.qty,0)}</Link>
    </nav>
  </header>
}
export const Footer = () => <footer>
  <div>
    <b className="logo">SportX</b>
    <p>Gear for every ground, court and trail.<br/>Serving players since 2024.</p>
  </div>
  <div>
    <h3>Company</h3>
    <p>SportX Retail (demo company)<br/>Cricket, football, fitness and more<br/>Mon to Sat, 10 am to 7 pm</p>
  </div>
  <div>
    <h3>Address</h3>
    <p>2nd Floor, Example Towers<br/>Sample Road, Madhapur<br/>Hyderabad, Telangana 500081</p>
    <p>support@sportx.example<br/>+91 98765 43210</p>
  </div>
  <div>
    <h3>Quick links</h3>
    <Link to="/shop">Shop</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link>
  </div>
  {/* <p>Demo store. No real payments or deliveries.</p> */}
</footer>