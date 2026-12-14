export type ConnectionStatus = "CONNECTED" | "DISCONNECTED" | "REQUIRES_QR";

export type MessageStatus = "PENDING" | "SENT" | "DELIVERED" | "READ" | "FAILED";

export interface WhatsAppCapabilities {
  supportsDeliveryStatus: boolean;
  supportsReadReceipt: boolean;
}

export interface SendMessageParams {
  phone: string;
  message: string;
  externalId: string;
}

export interface SendMessageResult {
  messageId: string;
  status: MessageStatus;
  provider: string;
}
