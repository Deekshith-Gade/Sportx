import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Navbar, Footer } from './ui'
import * as P from './pages'
export default function App() {
  const {pathname} = useLocation()
  useEffect(() => { window.scrollTo(0,0) }, [pathname])
  const routes = {'/':<P.Home/>,'/shop':<P.Shop/>,'/categories':<P.Categories/>,'/product/:id':<P.Product/>,'/cart':<P.Cart/>,'/wishlist':<P.Wishlist/>,
    '/login':<P.Auth/>,'/register':<P.Auth register/>,'/checkout':<P.Checkout/>,'/success':<P.Success/>,'/about':<P.About/>,'/contact':<P.Contact/>,'*':<P.NotFound/>}
  return <><Navbar/><main key={pathname}><Routes>{Object.entries(routes).map(([path,el]) => <Route key={path} path={path} element={el}/>)}</Routes></main><Footer/></>
}
