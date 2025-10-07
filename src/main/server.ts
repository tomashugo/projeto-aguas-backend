// import env from './config/env'

// import { MongoHelper } from '../infra/db/mongodb/helpers/mongo-helper'

// MongoHelper.connect(env.mongoUrl)
//   .then(async () => {
//     const app = (await import('./config/app')).default
//     app.listen(env.port, () => { console.log(`Server running at http://localhost:${env.port}`) })
//   })
//   .catch(console.error)

// process.on('SIGTERM', async () => {
//   const { MongoHelper } = await import('../infra/db/mongodb/helpers/mongo-helper')
//   await MongoHelper.disconnect()
//   process.exit(0)
// })

// src/main/server.ts
import env from './config/env'
import { MongoHelper } from '../infra/db/mongodb/helpers/mongo-helper'

async function main (): Promise<void> {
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
