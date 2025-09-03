"use client"

import * as React from "react"

export type ParsedFileResult = {
  name: string
  size: number
  type: string
  contentText?: string
  contentArrayBuffer?: ArrayBuffer
}

import {
  STATUS_TRANSLATIONS,
  TYPE_TRANSLATIONS,
  ACCOUNT_TYPE_TRANSLATIONS,
  type TransactionStatus,
} from "@/lib/translations"

export type { TransactionStatus }

export type Transaction = {
  provider: "revolut"
  originalType: string
  type: string
  accountType: string
  accountTypeEnglish?: string
  initiatedAt: string
  completedAt?: string
  description: string
  amount: number
  fee: number
  currency: string
  status: TransactionStatus
  balance?: number
}

const normalizeStatus = (value: string): TransactionStatus => {
  const normalized = value.trim().toUpperCase()
  return STATUS_TRANSLATIONS[normalized] || "unknown"
}

const toNumber = (value: string | undefined): number => {
  if (!value) return 0
  const trimmed = value.replace(/\s+/g, "").replace(/,/g, ",")
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : 0
}

const toIsoString = (value: string | undefined): string | undefined => {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const date = new Date(trimmed.replace(" ", "T") + "Z")
  if (Number.isNaN(date.getTime())) return trimmed
  return date.toISOString()
}

const csvSplitLine = (line: string): string[] => {
  const result: string[] = []
  let current = ""
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    if (char === '"') {
      const next = line[i + 1]
      if (inQuotes && next === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (char === "," && !inQuotes) {
      result.push(current)
      current = ""
      continue
    }
    current += char
  }
  result.push(current)
  return result.map((v) => v.trim())
}

const translateTypeToEnglish = (value: string): string => {
  const normalized = value.trim().toLowerCase()
  return TYPE_TRANSLATIONS[normalized] || value
}

const translateAccountTypeToEnglish = (value: string): string | undefined => {
  const normalized = value.trim().toLowerCase()
  if (!normalized) return undefined
  return ACCOUNT_TYPE_TRANSLATIONS[normalized] || value
}

export const parseRevolutCsv = (text: string): Transaction[] => {
  if (!text || !text.trim()) return []

  // Handle copied content wrapped in quotes
  const normalizedText = text.startsWith("\"") && text.endsWith("\"")
    ? text.slice(1, -1)
    : text

  const lines = normalizedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  if (lines.length === 0) return []

  // Detect and skip header if present (PT or EN)
  const firstCols = csvSplitLine(lines[0])
  const looksLikeHeader = firstCols.some((c) =>
    /descri|estado|montante|moeda|saldo|conclu|data|type|product|amount|currency|state|balance/i.test(c)
  )
  const startIndex = looksLikeHeader ? 1 : 0

  const transactions: Transaction[] = []

  for (let i = startIndex; i < lines.length; i += 1) {
    const row = csvSplitLine(lines[i])
    if (row.length < 6) continue

    // Revolut export (PT) typically has 10 columns:
    // 0: Tipo, 1: Conta, 2: Data criação, 3: Data conclusão, 4: Descrição,
    // 5: Montante, 6: Comissão, 7: Moeda, 8: Estado, 9: Saldo
    const tipo = row[0] ?? ""
    const conta = row[1] ?? ""
    const dataCriacao = row[2] ?? ""
    const dataConclusao = row[3] ?? ""
    const descricao = row[4] ?? ""
    const montante = row[5] ?? ""
    const comissao = row[6] ?? ""
    const moeda = row[7] ?? ""
    const estado = row[8] ?? ""
    const saldo = row[9] ?? ""

    const typeEnglish = translateTypeToEnglish(tipo)
    const accountEnglish = translateAccountTypeToEnglish(conta)

    const transaction: Transaction = {
      provider: "revolut",
      originalType: tipo,
      type: typeEnglish,
      accountType: conta,
      accountTypeEnglish: accountEnglish,
      initiatedAt: toIsoString(dataCriacao) ?? "",
      completedAt: toIsoString(dataConclusao),
      description: descricao,
      amount: toNumber(montante),
      fee: toNumber(comissao),
      currency: moeda || "EUR",
      status: normalizeStatus(estado),
      balance: saldo ? toNumber(saldo) : undefined,
    }

    transactions.push(transaction)
  }

  return transactions
}

export const useFileParser = () => {
  const [isReading, setIsReading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [lastResult, setLastResult] = React.useState<ParsedFileResult | null>(null)

  const readAsText = React.useCallback(async (file: File): Promise<ParsedFileResult> => {
    setIsReading(true)
    setError(null)
    try {
      const text = await file.text()
      const result: ParsedFileResult = {
        name: file.name,
        size: file.size,
        type: file.type,
        contentText: text,
      }
      // For now, print the contents to the console as requested
      // Note: Large files will log a lot of text
      console.log("[useFileParser] File text contents:", { name: file.name, type: file.type, size: file.size }, text)
      setLastResult(result)
      return result
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to read file as text"
      setError(message)
      throw e
    } finally {
      setIsReading(false)
    }
  }, [])

  const readAsArrayBuffer = React.useCallback(async (file: File): Promise<ParsedFileResult> => {
    setIsReading(true)
    setError(null)
    try {
      const buffer = await file.arrayBuffer()
      const result: ParsedFileResult = {
        name: file.name,
        size: file.size,
        type: file.type,
        contentArrayBuffer: buffer,
      }
      // Print summary only to avoid huge logs
      console.log("[useFileParser] File ArrayBuffer read:", { name: file.name, type: file.type, size: file.size, byteLength: buffer.byteLength })
      setLastResult(result)
      return result
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to read file as ArrayBuffer"
      setError(message)
      throw e
    } finally {
      setIsReading(false)
    }
  }, [])

  return {
    isReading,
    error,
    lastResult,
    readAsText,
    readAsArrayBuffer,
  }
}
