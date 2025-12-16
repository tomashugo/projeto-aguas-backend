export class ServerError extends Error {
  constructor (stack: string | undefined) {
    super('Internal Server Error')
    this.name = 'ServerError'
    if (stack !== undefined) {
      this.stack = stack
    }
  }
}
