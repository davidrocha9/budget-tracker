import { LanguageTranslations, TransactionStatus } from "./types"
import { enTranslations } from "./en"
import { ptTranslations } from "./pt"

// Combine all language translations into unified dictionaries
const allLanguages: LanguageTranslations[] = [enTranslations, ptTranslations]

export const STATUS_TRANSLATIONS: Record<string, TransactionStatus> = {}
export const TYPE_TRANSLATIONS: Record<string, string> = {}
export const ACCOUNT_TYPE_TRANSLATIONS: Record<string, string> = {}

// Merge all language translations into the unified dictionaries
allLanguages.forEach((lang) => {
  Object.assign(STATUS_TRANSLATIONS, lang.statuses)
  Object.assign(TYPE_TRANSLATIONS, lang.types)
  Object.assign(ACCOUNT_TYPE_TRANSLATIONS, lang.accountTypes)
})

// Re-export types for convenience
export type { TransactionStatus, LanguageTranslations } from "./types"
