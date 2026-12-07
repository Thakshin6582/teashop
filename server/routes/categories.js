import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router=Router()

router.get('/',async(req,res,next)=>{try{const[rows]=await pool.execute('SELECT * FROM categories WHERE is_active=1 ORDER BY name');res.json({success:true,data:rows})}catch(e){next(e)}})
router.post('/',authenticate,requireAdmin,async(req,res,next)=>{try{const b=req.body;const[result]=await pool.execute('INSERT INTO categories(name,slug,description,image_url) VALUES(?,?,?,?)',[b.name,b.slug,b.description||null,b.image_url||null]);res.status(201).json({success:true,data:{id:result.insertId}})}catch(e){next(e)}})
router.put('/:id',authenticate,requireAdmin,async(req,res,next)=>{try{await pool.execute('UPDATE categories SET name=?,slug=?,description=?,image_url=?,is_active=? WHERE id=?',[req.body.name,req.body.slug,req.body.description||null,req.body.image_url||null,req.body.is_active??1,req.params.id]);res.json({success:true,message:'Category updated.'})}catch(e){next(e)}})
router.delete('/:id',authenticate,requireAdmin,async(req,res,next)=>{try{await pool.execute('UPDATE categories SET is_active=0 WHERE id=?',[req.params.id]);res.json({success:true,message:'Category deactivated.'})}catch(e){next(e)}})

export default router
