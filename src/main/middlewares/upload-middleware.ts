import multer from 'multer'
import fs from 'fs'
import path from 'path'

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })


const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, 'uploads'),
  filename: (_, file, cb) => {
    const safeBase = path.basename(file.originalname).replace(/[^\w.\-]/g, '_')
    //const ext = file.originalname.split('.').pop()
    //const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    //cb(null, file.fieldname + '-' + uniqueSuffix + '.' + ext)
    const ext = safeBase.includes('.') ? `.${safeBase.split('.').pop()}` : ''
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`)
  }
})

//export const upload = multer({ storage })
export const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (_, file, cb) => {
    const allowed = ['application/pdf', 'text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    if (!allowed.includes(file.mimetype)) return cb(new Error('Tipo de arquivo não permitido'))
    cb(null, true)
  }
})