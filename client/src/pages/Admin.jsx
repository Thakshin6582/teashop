import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Admin() {
  const { user, loading } = useAuth()
  const [data,setData]=useState(null)
  const [error,setError]=useState('')
  useEffect(()=>{
    if(user?.role==='admin') api.get('/admin/dashboard').then(({data})=>setData(data.data)).catch(apiError=>setError(apiError.message||'Unable to load dashboard'))
  },[user])
  if(loading)return <main className="route-loading"><span>Loading admin…</span></main>
  if(!user)return <Navigate to="/login" replace />
  if(user.role!=='admin')return <Navigate to="/" replace />
  return <>
    <Navbar />
    <main className="admin-page">
      <header className="admin-heading"><div><span className="eyebrow">Zip Royal operations</span><h1>Admin <em>dashboard</em></h1></div><button className="button button-outline" onClick={async()=>{
        try {
          const response=await api.get('/admin/reports/export',{responseType:'blob'})
          const url=URL.createObjectURL(response.data)
          const link=document.createElement('a')
          link.href=url
          link.download='teashop-sales.csv'
          link.click()
          URL.revokeObjectURL(url)
        } catch(apiError){setError(apiError.message||'Unable to export sales report')}
      }}>Export sales CSV</button></header>
      {error&&<div className="form-error">{error}</div>}
      {!data&&<div className="admin-loading">Loading live records…</div>}
      {data&&<>
        <section className="admin-metrics">
          {[['Revenue',`₹${Number(data.revenue).toLocaleString('en-IN')}`],['Customers',data.customers],['Orders',data.orders],['Products',data.products],['Pending',data.pending_orders],['Completed',data.completed_orders],['Cancelled',data.cancelled_orders],['Low stock',data.low_stock]].map(([label,value])=><article key={label}><span>{label}</span><strong>{value}</strong></article>)}
        </section>
        <section className="admin-grid">
          <div className="admin-panel"><h2>Recent orders</h2><div className="admin-table"><div className="admin-row admin-row-head"><span>Order</span><span>Customer</span><span>Total</span><span>Status</span></div>{data.recent.map(order=><div className="admin-row" key={order.id}><span>{order.order_number}</span><span>{order.customer_name}</span><span>₹{order.total_amount}</span><span>{order.status}</span></div>)}</div></div>
          <div className="admin-panel"><h2>Best sellers</h2>{data.best.map(item=><div className="admin-best" key={item.id}><span>{item.name}</span><strong>{item.sold} sold</strong></div>)}</div>
        </section>
      </>}
    </main>
    <Footer />
  </>
}
