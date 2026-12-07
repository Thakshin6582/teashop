import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = Router()
router.use(authenticate, requireAdmin)

router.get('/dashboard', async (req, res, next) => {
  try {
    const [[totals]] = await pool.execute(`
      SELECT
        (SELECT COALESCE(SUM(total_amount),0) FROM orders WHERE payment_status='Paid' OR payment_method='cod') revenue,
        (SELECT COUNT(*) FROM users WHERE role='customer') customers,
        (SELECT COUNT(*) FROM orders) orders,
        (SELECT COUNT(*) FROM products WHERE is_active=1) products,
        (SELECT COUNT(*) FROM orders WHERE status='Pending') pending_orders,
        (SELECT COUNT(*) FROM orders WHERE status='Delivered') completed_orders,
        (SELECT COUNT(*) FROM orders WHERE status='Cancelled') cancelled_orders,
        (SELECT COUNT(*) FROM products WHERE stock_quantity<=10 AND is_active=1) low_stock
    `)
    const [monthly] = await pool.execute(`SELECT DATE_FORMAT(created_at,'%Y-%m') month,COALESCE(SUM(total_amount),0) revenue,COUNT(*) orders FROM orders GROUP BY DATE_FORMAT(created_at,'%Y-%m') ORDER BY month DESC LIMIT 12`)
    const [best] = await pool.execute(`SELECT p.id,p.name,p.image,SUM(oi.quantity) sold,COALESCE(SUM(oi.line_total),0) revenue FROM order_items oi JOIN products p ON p.id=oi.product_id GROUP BY p.id,p.name,p.image ORDER BY sold DESC LIMIT 5`)
    const [recent] = await pool.execute(`SELECT o.*,u.name customer_name FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 8`)
    res.json({success:true,data:{...totals,monthly,best,recent}})
  } catch(error){next(error)}
})

router.get('/customers', async (req,res,next) => {
  try { const [rows]=await pool.execute(`SELECT id,name,email,phone,role,is_active,created_at FROM users ORDER BY created_at DESC`);res.json({success:true,data:rows}) } catch(error){next(error)}
})
router.get('/orders', async (req,res,next) => {
  try { const [rows]=await pool.execute(`SELECT o.*,u.name customer_name,u.email customer_email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC`);res.json({success:true,data:rows}) } catch(error){next(error)}
})
router.get('/sales', async (req,res,next) => {
  try { const [rows]=await pool.execute(`SELECT DATE(created_at) date,COUNT(*) orders,COALESCE(SUM(total_amount),0) revenue FROM orders GROUP BY DATE(created_at) ORDER BY date DESC LIMIT 365`);res.json({success:true,data:rows}) } catch(error){next(error)}
})
router.get('/inventory', async (req,res,next) => {
  try { const [rows]=await pool.execute(`SELECT id,name,slug,stock_quantity,is_active FROM products ORDER BY stock_quantity ASC,name`);res.json({success:true,data:rows}) } catch(error){next(error)}
})
router.get('/reports/export', async (req,res,next) => {
  try {
    const [rows]=await pool.execute(`SELECT o.order_number,o.created_at,u.name customer_name,o.status,o.payment_method,o.payment_status,o.subtotal,o.discount_amount,o.shipping_amount,o.total_amount FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC`)
    const columns=['order_number','created_at','customer_name','status','payment_method','payment_status','subtotal','discount_amount','shipping_amount','total_amount']
    const escape=value=>`"${String(value??'').replaceAll('"','""')}"`
    res.setHeader('Content-Type','text/csv')
    res.setHeader('Content-Disposition','attachment; filename="teashop-sales.csv"')
    res.send(`${columns.join(',')}\n${rows.map(row=>columns.map(column=>escape(row[column])).join(',')).join('\n')}`)
  } catch(error){next(error)}
})

export default router
