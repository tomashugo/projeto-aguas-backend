export class ServiceBasketAlreadyAssignedError extends Error {
  constructor(serviceBasketId: string) {
    super(
      `ServiceBasketAlreadyAssignedError: Usuário já possui uma cesta de serviços vinculada para esta data. Cesta atual: ${serviceBasketId}`
    );
    this.name = "ServiceBasketAlreadyAssignedError";
  }
}

