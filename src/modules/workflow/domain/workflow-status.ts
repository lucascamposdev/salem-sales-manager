export type WorkflowStatus =
  | "PENDING"
  | "CALLING_1"
  | "WAITING_1"
  | "CALLING_2"
  | "WAITING_2"
  | "CALLING_3"
  | "DECIDING"
  | "MESSAGE_PENDING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "NEEDS_ATTENTION";

export const TERMINAL_WORKFLOW_STATUSES: readonly WorkflowStatus[] = [
  "COMPLETED",
  "FAILED",
  "CANCELLED",
];
