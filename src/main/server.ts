// src/main/server.ts
import 'dotenv/config'
import env from './config/env'
import { MongoHelper } from '../infra/db/mongodb/helpers/mongo-helper'
import { prisma } from '../infra/db/postgresql/helpers/prisma-client'

async function main (): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`
    console.log('Connected to PostgreSQL/Prisma')
  } catch (e) {
    console.error('Falha ao conectar ao PostgreSQL/Prisma:', e)
    process.exit(1)
  }

  await MongoHelper.connect(env.mongoUrl)

  const app = (await import('./config/app')).default

  const server = app.listen(env.port, () => {
    console.log(`Server running at http://localhost:${env.port}`)
  })

  // Encerramento gracioso em SIGTERM/SIGINT (K8s, systemd, Docker)
  const shutdown = async (signal: NodeJS.Signals) => {
    console.log(`[${signal}] graceful shutdown start`)
    // Para de aceitar novas conexões
    server.close(async (err?: Error) => {
      if (err) {
        console.error('Erro ao fechar HTTP server:', err)
      }

      // Desconecta bancos
      try {
        await prisma.$disconnect()
      } catch (e) {
        console.error('Erro ao desconectar Prisma:', e)
      }


      // Desconecta do Mongo
      try {
        await MongoHelper.disconnect()
      } catch (e) {
        console.error('Erro ao desconectar Mongo:', e)
      }
      console.log('Shutdown completo. Bye.')
      process.exit(err ? 1 : 0)
    })

    // timeout máximo de shutdown
    setTimeout(async () => {
      console.error('Shutdown forçado por timeout')
      try { await prisma.$disconnect() } catch {}
      try { await MongoHelper.disconnect() } catch {}
      process.exit(1)
    }, 10_000).unref()
  }

  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)

  // Falhas não tratadas → loga e encerra (evita processo “zumbi” em estado ruim)
  process.on('unhandledRejection', (reason) => {
    console.error('unhandledRejection:', reason)
    shutdown('SIGTERM')
  })
  process.on('uncaughtException', (err) => {
    console.error('uncaughtException:', err)
    shutdown('SIGTERM')
  })
}

main().catch(err => {
  console.error('Falha ao iniciar:', err)
  process.exit(1)
})
