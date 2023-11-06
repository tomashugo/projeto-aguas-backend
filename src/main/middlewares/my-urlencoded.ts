import bodyParser from 'body-parser'
// export const bodyParser = json({ limit: '10mb' })
export const myUrlEncoded = bodyParser.urlencoded({ extended: true, limit: '10mb' })
