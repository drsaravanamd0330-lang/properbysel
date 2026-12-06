import type { TicketCategory } from "@pbs/api-client";

export const CATEGORY_TEXT: Record<TicketCategory, string> = {
  GENERAL: "General question", ACCOUNT: "My account or login", LISTING: "A listing", PAYMENT: "A payment or refund", SAFETY: "Safety or fraud concern", GRIEVANCE: "Formal grievance (to the Grievance Officer)",
};
export const STATUS_TEXT: Record<string, string> = { OPEN: "Open", IN_PROGRESS: "In progress", WAITING_ON_USER: "Waiting for you", RESOLVED: "Resolved", CLOSED: "Closed" };

