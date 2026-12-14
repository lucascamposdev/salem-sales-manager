export class WhatsAppDisconnectedError extends Error {
  constructor() {
    super("O provedor de WhatsApp não está conectado.");
    this.name = "WhatsAppDisconnectedError";
  }
}

export class MessageStatusUnsupportedError extends Error {
  constructor() {
    super("O provedor de WhatsApp configurado não suporta consulta de status de mensagem.");
    this.name = "MessageStatusUnsupportedError";
  }
}
