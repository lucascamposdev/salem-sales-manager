export interface TelephonyCapabilities {
  supportsAmd: boolean;
  supportsOperatorBridge: boolean;
  supportsWebhookEvents: boolean;
  supportsPolling: boolean;
}

export interface StartCallParams {
  phone: string;
  idempotencyKey: string;
}

export interface StartCallResult {
  providerCallId: string;
}

export type CallOutcome = "HUMAN_CONTACT" | "VOICEMAIL" | "NO_ANSWER" | "FAILED" | "UNKNOWN";

export interface CallStatusResult {
  providerCallId: string;
  rawStatus: string;
  outcome: CallOutcome;
}

export interface TelephonyProvider {
  getCapabilities(): TelephonyCapabilities;
  startCall(params: StartCallParams): Promise<StartCallResult>;
  getCallStatus(callId: string): Promise<CallStatusResult>;
  connectOperator?(callId: string): Promise<void>;
}
