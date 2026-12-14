export class CallNotFoundError extends Error {
  constructor(public readonly callId: string) {
    super(`Chamada ${callId} não encontrada no provedor de telefonia.`);
    this.name = "CallNotFoundError";
  }
}

export class OperatorBridgeUnsupportedError extends Error {
  constructor() {
    super("O provedor de telefonia configurado não suporta conexão com o operador.");
    this.name = "OperatorBridgeUnsupportedError";
  }
}
