import multer from 'multer'
import path from 'path'
import fs from 'fs'

const uploadDir = path.resolve('uploads')
fs.mkdirSync(uploadDir,{recursive:true})

const storage=multer.diskStorage({
  destination:(req,file,cb)=>cb(null,uploadDir),
  filename:(req,file,cb)=>cb(null,`${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
})

export const productUpload=multer({
  storage,
  limits:{fileSize:5*1024*1024},
  fileFilter:(req,file,cb)=>{
    if(!['image/jpeg','image/png','image/webp'].includes(file.mimetype))return cb(new Error('Only JPG, PNG and WebP images are allowed.'))
    cb(null,true)
  }
})
