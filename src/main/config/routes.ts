import { Router, type Express } from 'express'
import fg from 'fast-glob'
import multer from 'multer'

const upload = multer({ dest: 'uploads/' })

export default (app: Express): void => {
  const router = Router()
  app.use('/api', upload.single('image'), router)
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  fg.sync('**/src/main/routes/**routes.ts').forEach(async (file) => (await import(`../../../${file}`)).default(router))
}
