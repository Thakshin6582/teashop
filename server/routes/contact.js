import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router=Router()
router.post('/',async(req,res,next)=>{
  try{
    const name=String(req.body.name||'').trim(),email=String(req.body.email||'').trim(),message=String(req.body.message||'').trim()
    if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||message.length<5)return res.status(400).json({success:false,message:'Please provide a valid name, email and message.'})
    await pool.execute('INSERT INTO contact_messages(name,email,subject,message) VALUES(?,?,?,?)',[name,email,req.body.subject||null,message])
    res.status(201).json({success:true,message:'Thank you. Your note has reached Zip Royal.'})
  }catch(e){next(e)}
})
router.get('/',authenticate,requireAdmin,async(req,res,next)=>{try{const[rows]=await pool.execute('SELECT * FROM contact_messages ORDER BY created_at DESC');res.json({success:true,data:rows})}catch(e){next(e)}})
export default router
