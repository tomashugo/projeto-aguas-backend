export class UserExistsError extends Error {
    constructor (userIdentifier: string) {
      super(`UserExistsError: ${userIdentifier}`)
      this.name = 'UserExistsError'
    }
  }
  