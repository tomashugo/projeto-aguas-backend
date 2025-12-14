export class PlateInUseError extends Error {
  constructor(carPlate: string) {
    super(`PlateInUseError: A placa ${carPlate} já está em uso por outro usuário`)
    this.name = 'PlateInUseError'
  }
}
