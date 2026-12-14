import type {
  ConnectionStatus,
  MessageStatus,
  SendMessageParams,
  SendMessageResult,
  WhatsAppCapabilities,
} from "./whatsapp.types";

export interface WhatsAppProvider {
  getCapabilities(): WhatsAppCapabilities;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getConnectionStatus(): Promise<ConnectionStatus>;
  sendText(params: SendMessageParams): Promise<SendMessageResult>;
  getMessageStatus?(messageId: string): Promise<MessageStatus>;
}
