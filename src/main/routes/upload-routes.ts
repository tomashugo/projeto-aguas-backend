import multer from 'multer'

import { type Router } from 'express'

import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeUploadController } from '../factories/upload/upload-factory'

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads')
  },
  filename: function (req, file, cb) {
    const ext = file.originalname.split('.').pop()
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + ext)
  }
})

const upload = multer({ storage })

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/upload', upload.single('file'), adaptRoute(makeUploadController()))
}
