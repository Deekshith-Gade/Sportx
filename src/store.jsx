import { createContext, useContext, useEffect, useState } from 'react'
const Ctx = createContext()
export const useStore = () => useContext(Ctx)
export const read = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
export const write = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
function useSaved(k,d) { const [v,set] = useState(() => read(k,d)); useEffect(() => write(k,v), [k,v]); return [v,set] }
export function StoreProvider({children}) {
  const [cart,setCart] = useSaved('cart',[])
  const [wish,setWish] = useSaved('wish',[])
  const [user,setUser] = useSaved('user',null)
  const [coupon,setCoupon] = useSaved('coupon','')
  const [toast,setToast] = useState('')
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2500); return () => clearTimeout(t) }, [toast])
  const add = (p, qty=1, variant=p.variants[0]||'') => {
    if (!p.stock) return setToast('This item is out of stock')
    const key = `${p.id}-${variant}`
    setCart(c => c.some(i => i.key===key) ? c.map(i => i.key===key ? {...i,qty:Math.min(i.qty+qty,p.stock)} : i) : [...c,{key,id:p.id,variant,qty}])
    setToast(`${p.name} added to cart`)
  }
  const toggleWish = id => { setToast(wish.includes(id) ? 'Removed from wishlist' : 'Added to wishlist'); setWish(w => w.includes(id) ? w.filter(x => x!==id) : [...w,id]) }
  return <Ctx.Provider value={{cart,setCart,wish,toggleWish,user,setUser,coupon,setCoupon,add,notify:setToast}}>
    {children}<div className="toast" role="status" hidden={!toast}>{toast}</div></Ctx.Provider>
}
