export default {
  mongoUrl: process.env.MONGO_URL ?? 'mongodb://0.0.0.0:27017/aguas-do-rio',
  port: process.env.PORT ?? 5050,
  jwtSecret: process.env.JWT_SECRET ?? 'kkis84$855asd990234na-##0ka@odj24'
}
