export type QueueTaskStatus = "PENDING" | "RUNNING" | "DONE" | "FAILED";

export interface RetryPolicy {
  maxAttempts: number;
  backoffMs: number;
}

export interface QueueTaskDescriptor<TPayload = unknown> {
  type: string;
  payload: TPayload;
  nextRunAt: Date;
  retryPolicy: RetryPolicy;
}
