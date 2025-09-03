export type TransactionStatus = "completed" | "pending" | "reverted" | "cancelled" | "unknown"

export interface LanguageTranslations {
  statuses: Record<string, TransactionStatus>
  types: Record<string, string>
  accountTypes: Record<string, string>
}
