"use client"

import * as React from "react"
import { type Transaction } from "./use-file-parser"

const STORAGE_KEY = "budget-tracker-transactions"

export interface TransactionStats {
  totalIncome: number
  totalExpenses: number
  netBalance: number
  transactionCount: number
  averageTransaction: number
  monthlyStats: Record<string, { income: number; expenses: number; count: number }>
}

export const useTransactions = () => {
  const [transactions, setTransactions] = React.useState<Transaction[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  // Load transactions from localStorage on mount
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      /*if (stored) {
        const parsed = JSON.parse(stored) as Transaction[]
        setTransactions(parsed)
      }*/
    } catch (error) {
      console.error("Failed to load transactions from localStorage:", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Save transactions to localStorage whenever they change
  const saveTransactions = React.useCallback((newTransactions: Transaction[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTransactions))
      setTransactions(newTransactions)

      console.log("Saved transactions to localStorage:", newTransactions);
    } catch (error) {
      console.error("Failed to save transactions to localStorage:", error)
    }
  }, [])

  // Add new transactions (merge with existing)
  const addTransactions = React.useCallback((newTransactions: Transaction[]) => {
    setTransactions(current => {
      // Remove duplicates based on description, amount, and date
      const existingIds = new Set(
        current.map(t => `${t.description}-${t.amount}-${t.initiatedAt}`)
      )
      
      const uniqueNew = newTransactions.filter(
        t => !existingIds.has(`${t.description}-${t.amount}-${t.initiatedAt}`)
      )
      
      const merged = [...current, ...uniqueNew]
      // Sort by date (newest first)
      merged.sort((a, b) => new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime())
      
      saveTransactions(merged)
      return merged
    })
  }, [saveTransactions])

  // Replace all transactions
  const replaceTransactions = React.useCallback((newTransactions: Transaction[]) => {
    const sorted = [...newTransactions].sort(
      (a, b) => new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime()
    )
    saveTransactions(sorted)
  }, [saveTransactions])

  // Clear all transactions
  const clearTransactions = React.useCallback(() => {
    saveTransactions([])
  }, [saveTransactions])

  // Delete specific transaction
  const deleteTransaction = React.useCallback((index: number) => {
    setTransactions(current => {
      const updated = current.filter((_, i) => i !== index)
      saveTransactions(updated)
      return updated
    })
  }, [saveTransactions])

  // Calculate statistics
  const stats = React.useMemo((): TransactionStats => {
    if (transactions.length === 0) {
      return {
        totalIncome: 0,
        totalExpenses: 0,
        netBalance: 0,
        transactionCount: 0,
        averageTransaction: 0,
        monthlyStats: {},
      }
    }

    let totalIncome = 0
    let totalExpenses = 0
    const monthlyStats: Record<string, { income: number; expenses: number; count: number }> = {}

    transactions.forEach(transaction => {
      // Only count completed transactions
      if (transaction.status !== "completed") return

      const amount = transaction.amount
      const monthKey = transaction.initiatedAt.substring(0, 7) // YYYY-MM

      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { income: 0, expenses: 0, count: 0 }
      }

      monthlyStats[monthKey].count += 1

      if (amount > 0) {
        totalIncome += amount
        monthlyStats[monthKey].income += amount
      } else {
        totalExpenses += Math.abs(amount)
        monthlyStats[monthKey].expenses += Math.abs(amount)
      }
    })

    const netBalance = totalIncome - totalExpenses
    const completedCount = transactions.filter(t => t.status === "completed").length
    const averageTransaction = completedCount > 0 ? netBalance / completedCount : 0

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      transactionCount: transactions.length,
      averageTransaction,
      monthlyStats,
    }
  }, [transactions])

  // Filter transactions by various criteria
  const filterTransactions = React.useCallback((filters: {
    status?: string
    type?: string
    dateFrom?: string
    dateTo?: string
    minAmount?: number
    maxAmount?: number
    search?: string
  }) => {
    return transactions.filter(transaction => {
      if (filters.status && transaction.status !== filters.status) return false
      if (filters.type && transaction.type !== filters.type) return false
      if (filters.dateFrom && transaction.initiatedAt < filters.dateFrom) return false
      if (filters.dateTo && transaction.initiatedAt > filters.dateTo) return false
      if (filters.minAmount !== undefined && transaction.amount < filters.minAmount) return false
      if (filters.maxAmount !== undefined && transaction.amount > filters.maxAmount) return false
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        if (!transaction.description.toLowerCase().includes(searchLower)) return false
      }
      return true
    })
  }, [transactions])

  return {
    transactions,
    isLoading,
    stats,
    addTransactions,
    replaceTransactions,
    clearTransactions,
    deleteTransaction,
    filterTransactions,
  }
}
